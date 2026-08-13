'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  User,
  ShoppingBag,
  CreditCard,
  LogOut,
  WalletCards,
} from 'lucide-react';

import { customerLogoutAction } from '@/lib/actions/customer-login';
import { Icon } from '@/components/ui/Icon';

type CustomerShellProps = {
  children: React.ReactNode;
  customerName?: string;
};

export function CustomerShell({ children }: CustomerShellProps) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-blue-100 bg-blue-600 text-white shadow-sm">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20">
              <Icon icon={WalletCards} size={21} />
            </span>

            <div>
              <h1 className="text-lg font-bold">دفتر البسطة</h1>
            </div>
          </div>

          <form action={customerLogoutAction}>
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-sm font-medium text-white ring-1 ring-white/20 transition hover:bg-white/20"
            >
              <Icon icon={LogOut} size={16} />
              خروج
            </button>
          </form>
        </div>
      </header>

      <main className="pb-24">{children}</main>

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
