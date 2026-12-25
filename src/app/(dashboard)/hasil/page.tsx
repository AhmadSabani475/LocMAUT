import { getUserWorkspaceData } from '@/lib/supabase/data';
import { ResultsClient } from '@/components/hasil/ResultsClient';

export const dynamic = 'force-dynamic';

export default async function HasilPage() {
  const workspace = await getUserWorkspaceData();

  return (
    <ResultsClient
      criteria={workspace.criteria}
      alternatives={workspace.alternatives}
    />
  );
}
