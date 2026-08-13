'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Users, Plus, CreditCard, Inbox } from 'lucide-react';

import { messages } from '@/lib/messages/ar';
import { Icon } from '@/components/ui/Icon';

type BottomNavProps = {
  pendingRequestsCount?: number;
};

export function BottomNav({ pendingRequestsCount = 0 }: BottomNavProps) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto grid max-w-5xl grid-cols-5">
        {/* الرئيسية */}
        <Link
          href="/dashboard"
          className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold transition ${
            isActive('/dashboard')
              ? 'text-blue-600'
              : 'text-slate-400 hover:text-slate-700'
          }`}
        >
          <Icon icon={Home} size={22} />
          {messages.nav.dashboard}
        </Link>

        {/* الزبائن */}
        <Link
          href="/customers"
          className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold transition ${
            isActive('/customers')
              ? 'text-blue-600'
              : 'text-slate-400 hover:text-slate-700'
          }`}
        >
          <Icon icon={Users} size={22} />
          {messages.nav.customers}
        </Link>

        {/* إضافة - زر بارز */}
        <div className="flex items-center justify-center">
          <Link
            href="/customers/new"
            aria-label="إضافة"
            className="flex h-11 w-11 -translate-y-3.5 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg ring-4 ring-slate-100 transition hover:bg-blue-700 active:scale-95"
          >
            <Icon icon={Plus} size={24} />
          </Link>
        </div>
        
        {/* الدفعات */}
        <Link
          href="/payments"
          className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold transition ${
            isActive('/payments')
              ? 'text-blue-600'
              : 'text-slate-400 hover:text-slate-700'
          }`}
        >
          <Icon icon={CreditCard} size={22} />
          الدفعات
        </Link>

        {/* الطلبات */}
        <Link
          href="/payment-requests"
          className={`relative flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold transition ${
            isActive('/payment-requests')
              ? 'text-blue-600'
              : 'text-slate-400 hover:text-slate-700'
          }`}
        >
          <span className="relative">
            <Icon icon={Inbox} size={22} />
            {pendingRequestsCount > 0 ? (
              <span className="absolute -left-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[9px] font-bold text-white ring-2 ring-white">
                {pendingRequestsCount > 99 ? '99+' : pendingRequestsCount}
              </span>
            ) : null}
          </span>
          الطلبات
        </Link>
      </div>
    </nav>
  );
}
