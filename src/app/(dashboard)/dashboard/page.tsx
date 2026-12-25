import { getUserWorkspaceData } from '@/lib/supabase/data';
import { DashboardClient } from '@/components/dashboard/DashboardClient';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const workspace = await getUserWorkspaceData();

  return (
    <DashboardClient
      initialCriteria={workspace.criteria}
      initialAlternatives={workspace.alternatives}
    />
  );
}
