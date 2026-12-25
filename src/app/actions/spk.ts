'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { resetUserData } from '@/lib/supabase/data';

export interface ActionResult {
  ok: boolean;
  error?: string;
}

const uuidSchema = z.string().uuid('ID tidak valid.');

function friendlyError(err: unknown, fallback: string): string {
  if (err instanceof z.ZodError) {
    return err.issues[0]?.message ?? fallback;
  }
  if (err instanceof Error && err.message.startsWith('APP:')) {
    return err.message.slice(4);
  }
  console.error('[SPK Action Error]', err);
  return fallback;
}
function revalidateAll() {
  revalidatePath('/dashboard');
  revalidatePath('/kriteria');
  revalidatePath('/perhitungan');
  revalidatePath('/hasil');
}

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    throw new Error('APP:Sesi berakhir. Silakan login kembali.');
  }
  return { supabase, user };
}

export async function resetDemoDataAction(): Promise<ActionResult> {
  try {
    const { supabase, user } = await requireUser();
    await resetUserData(supabase, user.id);
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Gagal mereset data demo.',
    };
  }
}

const upsertEvalSchema = z.object({
  alternativeId: z.string().uuid(),
  criterionId: z.string().uuid(),
  value: z.number().finite(),
});

export async function upsertEvaluationAction(input: {
  alternativeId: string;
  criterionId: string;
  value: number;
}): Promise<ActionResult> {
  try {
    const parsed = upsertEvalSchema.parse(input);
    const { supabase, user } = await requireUser();

    const { error } = await supabase.from('evaluations').upsert(
      {
        user_id: user.id,
        alternative_id: parsed.alternativeId,
        criterion_id: parsed.criterionId,
        value: parsed.value,
      },
      { onConflict: 'alternative_id,criterion_id' }
    );

    if (error) throw new Error(error.message);
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Gagal menyimpan nilai sel.',
    };
  }
}

const alternativePayloadSchema = z.object({
  code: z.string().trim().min(1, 'Kode wajib diisi').max(12),
  name: z.string().trim().min(2, 'Nama kawasan wajib diisi').max(120),
  values: z.record(z.string().uuid(), z.number().finite()),
});

export async function createAlternativeAction(input: {
  code: string;
  name: string;
  values: Record<string, number>;
}): Promise<ActionResult> {
  try {
    const parsed = alternativePayloadSchema.parse(input);
    const { supabase, user } = await requireUser();

    const { count } = await supabase
      .from('alternatives')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id);

    const { data: alt, error: altError } = await supabase
      .from('alternatives')
      .insert({
        user_id: user.id,
        code: parsed.code.toUpperCase(),
        name: parsed.name,
        sort_order: (count ?? 0) + 1,
      })
      .select('id')
      .single();

    if (altError || !alt) {
      throw new Error(
        altError?.message.includes('duplicate')
          ? `Kode alternatif "${parsed.code}" sudah digunakan.`
          : altError?.message ?? 'Gagal menambah alternatif.'
      );
    }

    const evalRows = Object.entries(parsed.values).map(([criterionId, value]) => ({
      user_id: user.id,
      alternative_id: alt.id as string,
      criterion_id: criterionId,
      value,
    }));

    if (evalRows.length > 0) {
      const { error: evalError } = await supabase
        .from('evaluations')
        .insert(evalRows);
      if (evalError) throw new Error(evalError.message);
    }

    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Gagal menambah alternatif.',
    };
  }
}

export async function updateAlternativeAction(
  alternativeId: string,
  input: {
    code: string;
    name: string;
    values: Record<string, number>;
  }
): Promise<ActionResult> {
  try {
    const safeId = uuidSchema.parse(alternativeId);
    const parsed = alternativePayloadSchema.parse(input);
    const { supabase, user } = await requireUser();

    const { error: altError } = await supabase
      .from('alternatives')
      .update({
        code: parsed.code.toUpperCase(),
        name: parsed.name,
      })
      .eq('id', safeId)
      .eq('user_id', user.id);

    if (altError) throw new Error(altError.message);

    const evalRows = Object.entries(parsed.values).map(([criterionId, value]) => ({
      user_id: user.id,
      alternative_id: safeId,
      criterion_id: criterionId,
      value,
    }));

    if (evalRows.length > 0) {
      const { error: evalError } = await supabase
        .from('evaluations')
        .upsert(evalRows, { onConflict: 'alternative_id,criterion_id' });
      if (evalError) throw new Error(evalError.message);
    }

    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: friendlyError(err, 'Gagal mengubah alternatif.'),
    };
  }
}

export async function deleteAlternativeAction(
  alternativeId: string
): Promise<ActionResult> {
  try {
    const safeId = uuidSchema.parse(alternativeId);
    const { supabase, user } = await requireUser();
    const { error } = await supabase
      .from('alternatives')
      .delete()
      .eq('id', safeId)
      .eq('user_id', user.id);

    if (error) throw new Error(error.message);
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: friendlyError(err, 'Gagal menghapus alternatif.'),
    };
  }
}

const criteriaUpdateSchema = z
  .array(
    z.object({
      id: z.string().uuid(),
      name: z.string().trim().min(2).max(120),
      type: z.enum(['Benefit', 'Cost']),
      unit: z.string().trim().min(1).max(40),
      rawWeight: z.number().positive('Bobot awal harus lebih besar dari 0'),
      isQualitative: z.boolean(),
    })
  )
  .max(100, 'Maksimal 100 kriteria.');

export async function updateCriteriaBatchAction(
  updates: {
    id: string;
    name: string;
    type: 'Benefit' | 'Cost';
    unit: string;
    rawWeight: number;
    isQualitative: boolean;
  }[]
): Promise<ActionResult> {
  try {
    const parsed = criteriaUpdateSchema.parse(updates);
    const { supabase, user } = await requireUser();

    const results = await Promise.all(
      parsed.map((item) =>
        supabase
          .from('criteria')
          .update({
            name: item.name,
            type: item.type,
            unit: item.unit,
            raw_weight: item.rawWeight,
            is_qualitative: item.isQualitative,
          })
          .eq('id', item.id)
          .eq('user_id', user.id)
      )
    );

    const firstErr = results.find((r) => r.error)?.error;
    if (firstErr) throw new Error(firstErr.message);

    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: friendlyError(err, 'Gagal menyimpan kriteria & bobot.'),
    };
  }
}

const createCriterionSchema = z.object({
  code: z.string().trim().min(1).max(12),
  name: z.string().trim().min(2).max(120),
  type: z.enum(['Benefit', 'Cost']),
  unit: z.string().trim().min(1).max(40),
  rawWeight: z.number().positive(),
  isQualitative: z.boolean(),
});

export async function createCriterionAction(input: {
  code: string;
  name: string;
  type: 'Benefit' | 'Cost';
  unit: string;
  rawWeight: number;
  isQualitative: boolean;
}): Promise<ActionResult> {
  try {
    const parsed = createCriterionSchema.parse(input);
    const { supabase, user } = await requireUser();

    const { count } = await supabase
      .from('criteria')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id);

    const { data: created, error: createError } = await supabase
      .from('criteria')
      .insert({
        user_id: user.id,
        code: parsed.code.toUpperCase(),
        name: parsed.name,
        type: parsed.type,
        unit: parsed.unit,
        raw_weight: parsed.rawWeight,
        is_qualitative: parsed.isQualitative,
        sort_order: (count ?? 0) + 1,
      })
      .select('id')
      .single();

    if (createError || !created) {
      throw new Error(
        createError?.message.includes('duplicate')
          ? `Kode kriteria "${parsed.code}" sudah digunakan.`
          : createError?.message ?? 'Gagal menambah kriteria.'
      );
    }

    // Initialize default evaluation values for existing alternatives
    const { data: alts } = await supabase
      .from('alternatives')
      .select('id')
      .eq('user_id', user.id);

    if (alts && alts.length > 0) {
      const defaultVal = parsed.isQualitative ? 3 : 0;
      await supabase.from('evaluations').insert(
        alts.map((a) => ({
          user_id: user.id,
          alternative_id: a.id as string,
          criterion_id: created.id as string,
          value: defaultVal,
        }))
      );
    }

    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Gagal menambah kriteria.',
    };
  }
}

export async function deleteCriterionAction(
  criterionId: string
): Promise<ActionResult> {
  try {
    const safeId = uuidSchema.parse(criterionId);
    const { supabase, user } = await requireUser();

    const { count } = await supabase
      .from('criteria')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id);

    if ((count ?? 0) <= 1) {
      return { ok: false, error: 'Minimal harus ada 1 kriteria aktif.' };
    }

    const { error } = await supabase
      .from('criteria')
      .delete()
      .eq('id', safeId)
      .eq('user_id', user.id);

    if (error) throw new Error(error.message);
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: friendlyError(err, 'Gagal menghapus kriteria.'),
    };
  }
}
