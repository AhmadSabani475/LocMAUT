import { redirect } from 'next/navigation';
import { getUserWorkspaceData } from '@/lib/supabase/data';
import { ModeProvider } from '@/components/providers/ModeProvider';
import { WorkspaceProvider } from '@/components/providers/WorkspaceProvider';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { SetupNotice } from '@/components/layout/SetupNotice';

export const dynamic = 'force-dynamic';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const workspace = await getUserWorkspaceData();

  if (!workspace.configured || workspace.error) {
    return <SetupNotice error={workspace.error} />;
  }

  if (!workspace.user) {
    redirect('/login');
  }

  const fullName =
    typeof workspace.user.user_metadata?.full_name === 'string'
      ? workspace.user.user_metadata.full_name
      : undefined;

  return (
    <ModeProvider>
      <WorkspaceProvider
        initialCriteria={workspace.criteria}
        initialAlternatives={workspace.alternatives}
      >
        <DashboardShell
          userEmail={workspace.user.email ?? 'user@locmaut.id'}
          userName={fullName}
        >
          {children}
        </DashboardShell>
      </WorkspaceProvider>
    </ModeProvider>
  );
}
