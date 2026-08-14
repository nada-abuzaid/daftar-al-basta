'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';

import { AppHeader } from '@/components/layout/AppHeader';
import { BottomNav } from '@/components/layout/BottomNav';

type ProtectedShellProps = {
  children: ReactNode;
  shopName?: string | null;
  pendingRequestsCount: number;
};

export function ProtectedShell({
  children,
  shopName,
  pendingRequestsCount,
}: ProtectedShellProps) {
  const pathname = usePathname();
  const isDashboard = pathname === '/dashboard';
  const isCustomerDetails = /^\/customers\/[^/]+$/.test(pathname);

  return (
    <div className="min-h-full pb-16 pt-[env(safe-area-inset-top)]">
      {!isDashboard && !isCustomerDetails ? (
        <AppHeader />
      ) : null}
      <main>{children}</main>

      <BottomNav pendingRequestsCount={pendingRequestsCount} />
    </div>
  );
}
