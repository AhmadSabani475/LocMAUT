import { cache } from 'react';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import { createClient, isSupabaseConfigured } from './server';
import { SEED_ALTERNATIVES, SEED_CRITERIA } from '@/lib/maut/seed-data';
import type { Alternative, Criterion, CriterionType } from '@/lib/maut/types';

export interface WorkspaceData {
  configured: boolean;
  user: User | null;
  criteria: Criterion[];
  alternatives: Alternative[];
  error?: string;
}

export async function seedUserData(
  supabase: SupabaseClient,
  userId: string
): Promise<void> {
  // 1. Upsert 7 seed criteria (idempotent against concurrent requests)
  const { error: critError } = await supabase.from('criteria').upsert(
    SEED_CRITERIA.map((c) => ({
      user_id: userId,
      code: c.code,
      name: c.name,
      type: c.type,
      unit: c.unit,
      raw_weight: c.rawWeight,
      is_qualitative: c.isQualitative,
      sort_order: c.sortOrder,
    })),
    { onConflict: 'user_id,code', ignoreDuplicates: true }
  );

  if (critError) {
    throw new Error(`Gagal seed kriteria: ${critError.message}`);
  }

  const { data: insertedCriteria, error: fetchCritError } = await supabase
    .from('criteria')
    .select('id, code')
    .eq('user_id', userId);

  if (fetchCritError || !insertedCriteria) {
    throw new Error(
      `Gagal memuat kriteria hasil seed: ${fetchCritError?.message ?? 'Unknown error'}`
    );
  }

  const critIdByCode = new Map<string, string>(
    insertedCriteria.map((c) => [c.code as string, c.id as string])
  );

  // 2. Upsert 5 seed alternatives (idempotent)
  const { error: altError } = await supabase.from('alternatives').upsert(
    SEED_ALTERNATIVES.map((a) => ({
      user_id: userId,
      code: a.code,
      name: a.name,
      sort_order: a.sortOrder,
    })),
    { onConflict: 'user_id,code', ignoreDuplicates: true }
  );

  if (altError) {
    throw new Error(`Gagal seed alternatif: ${altError.message}`);
  }

  const { data: insertedAlts, error: fetchAltError } = await supabase
    .from('alternatives')
    .select('id, code')
    .eq('user_id', userId);

  if (fetchAltError || !insertedAlts) {
    throw new Error(
      `Gagal memuat alternatif hasil seed: ${fetchAltError?.message ?? 'Unknown error'}`
    );
  }

  const altIdByCode = new Map<string, string>(
    insertedAlts.map((a) => [a.code as string, a.id as string])
  );

  // 3. Upsert 35 seed evaluations (idempotent)
  const evaluationsPayload: {
    user_id: string;
    alternative_id: string;
    criterion_id: string;
    value: number;
  }[] = [];

  for (const seedAlt of SEED_ALTERNATIVES) {
    const alternativeId = altIdByCode.get(seedAlt.code);
    if (!alternativeId) continue;

    for (const [critCode, val] of Object.entries(seedAlt.scores)) {
      const criterionId = critIdByCode.get(critCode);
      if (!criterionId) continue;

      evaluationsPayload.push({
        user_id: userId,
        alternative_id: alternativeId,
        criterion_id: criterionId,
        value: val,
      });
    }
  }

  const { error: evalError } = await supabase
    .from('evaluations')
    .upsert(evaluationsPayload, {
      onConflict: 'alternative_id,criterion_id',
      ignoreDuplicates: true,
    });

  if (evalError) {
    throw new Error(`Gagal seed evaluasi: ${evalError.message}`);
  }
}

export async function resetUserData(
  supabase: SupabaseClient,
  userId: string
): Promise<void> {
  // Delete in dependency order
  await supabase.from('evaluations').delete().eq('user_id', userId);
  await supabase.from('alternatives').delete().eq('user_id', userId);
  await supabase.from('criteria').delete().eq('user_id', userId);

  await seedUserData(supabase, userId);
}

export const getUserWorkspaceData = cache(async (): Promise<WorkspaceData> => {
  if (!isSupabaseConfigured()) {
    return {
      configured: false,
      user: null,
      criteria: [],
      alternatives: [],
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      configured: true,
      user: null,
      criteria: [],
      alternatives: [],
    };
  }

  // Fetch all 3 tables in parallel in a single round-trip
  const [critRes, altRes, evalRes] = await Promise.all([
    supabase
      .from('criteria')
      .select('id, code, name, type, unit, raw_weight, is_qualitative, sort_order')
      .eq('user_id', user.id)
      .order('sort_order', { ascending: true }),
    supabase
      .from('alternatives')
      .select('id, code, name, sort_order')
      .eq('user_id', user.id)
      .order('sort_order', { ascending: true }),
    supabase
      .from('evaluations')
      .select('alternative_id, criterion_id, value')
      .eq('user_id', user.id),
  ]);

  if (critRes.error) {
    return {
      configured: true,
      user,
      criteria: [],
      alternatives: [],
      error: `Gagal memuat tabel database (${critRes.error.message}). Pastikan Anda sudah menjalankan supabase/schema.sql di SQL Editor Supabase.`,
    };
  }

  let criteriaRows = critRes.data ?? [];
  let altRows = altRes.data ?? [];
  let evalRows = evalRes.data ?? [];

  // Auto-seed new user with exact Excel data
  if (criteriaRows.length === 0) {
    try {
      await seedUserData(supabase, user.id);
      const [c2, a2, e2] = await Promise.all([
        supabase
          .from('criteria')
          .select('id, code, name, type, unit, raw_weight, is_qualitative, sort_order')
          .eq('user_id', user.id)
          .order('sort_order', { ascending: true }),
        supabase
          .from('alternatives')
          .select('id, code, name, sort_order')
          .eq('user_id', user.id)
          .order('sort_order', { ascending: true }),
        supabase
          .from('evaluations')
          .select('alternative_id, criterion_id, value')
          .eq('user_id', user.id),
      ]);
      criteriaRows = c2.data ?? [];
      altRows = a2.data ?? [];
      evalRows = e2.data ?? [];
    } catch (err) {
      return {
        configured: true,
        user,
        criteria: [],
        alternatives: [],
        error: err instanceof Error ? err.message : 'Gagal auto-seed data awal.',
      };
    }
  }

  const evalMap = new Map<string, Record<string, number>>();
  for (const ev of evalRows ?? []) {
    const altId = ev.alternative_id as string;
    const critId = ev.criterion_id as string;
    if (!evalMap.has(altId)) evalMap.set(altId, {});
    evalMap.get(altId)![critId] = Number(ev.value);
  }

  const criteria: Criterion[] = (criteriaRows ?? []).map((c) => ({
    id: c.id as string,
    code: c.code as string,
    name: c.name as string,
    type: c.type as CriterionType,
    unit: c.unit as string,
    rawWeight: Number(c.raw_weight),
    isQualitative: Boolean(c.is_qualitative),
    sortOrder: Number(c.sort_order),
  }));

  const alternatives: Alternative[] = (altRows ?? []).map((a) => ({
    id: a.id as string,
    code: a.code as string,
    name: a.name as string,
    sortOrder: Number(a.sort_order),
    values: evalMap.get(a.id as string) ?? {},
  }));

  return {
    configured: true,
    user,
    criteria,
    alternatives,
  };
});
