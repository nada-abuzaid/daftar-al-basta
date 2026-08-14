'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  User,
  ShoppingBag,
  CreditCard,
} from 'lucide-react';

import { Icon } from '@/components/ui/Icon';

type CustomerShellProps = {
  children: React.ReactNode;
};

export function CustomerShell({
  children,
}: CustomerShellProps) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="pb-24">
        {children}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto grid max-w-3xl grid-cols-3">
          <Link
            href="/my-account"
            className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-semibold transition ${
              pathname === '/my-account'
                ? 'text-blue-600'
                : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <Icon icon={User} size={22} />
            حسابي
          </Link>

          <Link
            href="/my-account/purchases"
            className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-semibold transition ${
              pathname.startsWith('/my-account/purchases')
                ? 'text-blue-600'
                : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <Icon icon={ShoppingBag} size={22} />
            المشتريات
          </Link>

          <Link
            href="/my-account/payments"
            className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-semibold transition ${
              pathname.startsWith('/my-account/payments')
                ? 'text-blue-600'
                : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <Icon icon={CreditCard} size={22} />
            الدفعات
          </Link>
        </div>
      </nav>
    </div>
  );
}