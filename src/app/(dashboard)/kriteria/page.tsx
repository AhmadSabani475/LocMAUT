import { getUserWorkspaceData } from '@/lib/supabase/data';
import { CriteriaClient } from '@/components/kriteria/CriteriaClient';

export const dynamic = 'force-dynamic';

export default async function KriteriaPage() {
  const workspace = await getUserWorkspaceData();

  return <CriteriaClient initialCriteria={workspace.criteria} />;
}
