import { getUserWorkspaceData } from '@/lib/supabase/data';
import { CalculationClient } from '@/components/perhitungan/CalculationClient';

export const dynamic = 'force-dynamic';

export default async function PerhitunganPage() {
  const workspace = await getUserWorkspaceData();

  return (
    <CalculationClient
      criteria={workspace.criteria}
      alternatives={workspace.alternatives}
    />
  );
}
