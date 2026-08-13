import { ProtectedShell } from '@/components/layout/ProtectedShell';
import { requireUser } from '@/lib/auth';
import { getProfile } from '@/lib/queries/dashboard';

export default async function ProtectedLayout({ children }: LayoutProps<'/'>) {
  const { userId, supabase } = await requireUser();

  const profile = await getProfile(supabase, userId);

  const { count: pendingRequestsCount, error: pendingRequestsError } =
    await supabase
      .from('payment_requests')
      .select('id', {
        count: 'exact',
        head: true,
      })
      .eq('owner_id', userId)
      .eq('status', 'pending');

  if (pendingRequestsError) {
    console.error(
      'Failed to count pending payment requests:',
      pendingRequestsError,
    );
  }

  return (
    <ProtectedShell
      shopName={profile?.shop_name}
      pendingRequestsCount={pendingRequestsCount ?? 0}
    >
      {children}
    </ProtectedShell>
  );
}
