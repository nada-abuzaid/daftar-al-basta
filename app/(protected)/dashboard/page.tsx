import Link from 'next/link';
import {
  UserPlus,
  ShoppingCart,
  Users,
  Inbox,
  Wallet,
  ShoppingBag,
  CreditCard,
} from 'lucide-react';

import { PageContainer } from '@/components/layout/PageContainer';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/Icon';
import { requireUser } from '@/lib/auth';
import { messages } from '@/lib/messages/ar';
import { getDashboardStats } from '@/lib/queries/dashboard';
import { formatCurrency, formatDate } from '@/lib/utils/format';

export default async function DashboardPage() {
  const { userId, supabase } = await requireUser();

  const stats = await getDashboardStats(supabase, userId);

  const { count: pendingPaymentRequestsCount, error: pendingRequestsError } =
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

  const pendingRequestsCount = pendingPaymentRequestsCount ?? 0;
  const recentPurchases = stats.recentPurchases.slice(0, 3);
  const recentPayments = stats.recentPayments.slice(0, 3);

  return (
    <PageContainer>
      {/* ======================================================
          TOP APP HERO
      ====================================================== */}
      <section className="-mx-4 -mt-4 sm:-mx-6 sm:-mt-5">
        <div className="relative overflow-hidden bg-gradient-to-b from-blue-500 to-blue-400 px-5 pb-28 pt-8 text-white sm:rounded-b-[32px] sm:px-8">
          {/* subtle background glow */}
          <div className="pointer-events-none absolute -left-20 top-4 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
          <div className="pointer-events-none absolute -right-16 bottom-0 h-48 w-48 rounded-full bg-blue-300/20 blur-3xl" />

          <div className="relative mx-auto flex max-w-xl flex-col items-center text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 shadow-lg ring-1 ring-white/20 backdrop-blur-sm">
              <Icon icon={Wallet} size={34} className="text-white" />
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              دفتر البسطة
            </h1>

            <p className="mt-2 text-sm font-medium text-blue-50 sm:text-base">
              إدارة الديون والمشتريات
            </p>
          </div>
        </div>

        {/* ======================================================
            OVERLAPPING SUMMARY CARD
        ====================================================== */}
        <div className="relative z-10 -mt-20 px-4 sm:px-6">
          <div className="mx-auto max-w-4xl overflow-hidden rounded-[26px] border border-slate-100 bg-white shadow-[0_12px_35px_rgba(15,23,42,0.10)]">
            <div className="grid grid-cols-3 divide-x-reverse divide-x divide-slate-100">
              {/* Customers */}
              <div className="flex min-w-0 flex-col items-center px-2 py-5 text-center sm:px-5 sm:py-6">
                <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                  <Icon icon={Users} size={22} />
                </span>

                <p className="text-xs font-semibold text-slate-700 sm:text-sm">
                  عدد الزبائن
                </p>

                <p
                  dir="ltr"
                  className="mt-1 text-2xl font-extrabold text-blue-600 sm:text-3xl"
                >
                  {stats.totalCustomers}
                </p>

                <p className="mt-1 hidden text-xs text-slate-400 sm:block">
                  زبون مسجل
                </p>
              </div>

              {/* Total debt */}
              <div className="flex min-w-0 flex-col items-center px-2 py-5 text-center sm:px-5 sm:py-6">
                <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                  <Icon icon={Wallet} size={22} />
                </span>

                <p className="text-xs font-semibold text-slate-700 sm:text-sm">
                  إجمالي الديون
                </p>

                <p
                  dir="ltr"
                  className="mt-1 whitespace-nowrap text-xl font-extrabold text-blue-600 sm:text-3xl"
                >
                  {formatCurrency(stats.totalOutstandingDebt)}
                </p>

                <p className="mt-1 hidden text-xs text-slate-400 sm:block">
                  المبلغ المستحق
                </p>
              </div>

              {/* Customers with balance */}
              <div className="flex min-w-0 flex-col items-center px-2 py-5 text-center sm:px-5 sm:py-6">
                <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <Icon icon={ShoppingBag} size={22} />
                </span>

                <p className="text-xs font-semibold leading-5 text-slate-700 sm:text-sm">
                  عليهم رصيد
                </p>

                <p
                  dir="ltr"
                  className="mt-1 text-2xl font-extrabold text-emerald-600 sm:text-3xl"
                >
                  {stats.customersWithBalance}
                </p>

                <p className="mt-1 hidden text-xs text-slate-400 sm:block">
                  حساب مفتوح
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================
          QUICK ACTIONS
      ====================================================== */}
      <div className="mt-5 grid grid-cols-4 gap-2 sm:gap-3">
        <Link
          href="/customers/new"
          className="flex min-w-0 flex-col items-center justify-center gap-2 rounded-2xl border border-slate-100 bg-white px-1 py-4 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <Icon icon={UserPlus} size={21} />
          </span>

          <span className="text-[11px] font-bold leading-4 text-slate-800 sm:text-sm">
            إضافة زبون
          </span>
        </Link>

        <Link
          href="/purchases/new"
          className="flex min-w-0 flex-col items-center justify-center gap-2 rounded-2xl border border-slate-100 bg-white px-1 py-4 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <Icon icon={ShoppingCart} size={21} />
          </span>

          <span className="text-[11px] font-bold leading-4 text-slate-800 sm:text-sm">
            إضافة مشترى
          </span>
        </Link>

        <Link
          href="/customers"
          className="flex min-w-0 flex-col items-center justify-center gap-2 rounded-2xl border border-slate-100 bg-white px-1 py-4 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <Icon icon={Users} size={21} />
          </span>

          <span className="text-[11px] font-bold leading-4 text-slate-800 sm:text-sm">
            الزبائن
          </span>
        </Link>

        <Link
          href="/payment-requests"
          className="relative flex min-w-0 flex-col items-center justify-center gap-2 rounded-2xl border border-slate-100 bg-white px-1 py-4 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
        >
          {pendingRequestsCount > 0 ? (
            <span className="absolute right-2 top-2 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white ring-2 ring-white">
              {pendingRequestsCount > 99 ? '99+' : pendingRequestsCount}
            </span>
          ) : null}

          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <Icon icon={Inbox} size={21} />
          </span>

          <span className="text-[11px] font-bold leading-4 text-slate-800 sm:text-sm">
            طلبات الدفعات
          </span>
        </Link>
      </div>

      {/* ======================================================
          PENDING REQUEST ALERT
      ====================================================== */}
      {pendingRequestsCount > 0 ? (
        <Link
          href="/payment-requests"
          className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-3.5 transition hover:bg-amber-50"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
              <Icon icon={Inbox} size={20} />
            </span>

            <div className="min-w-0">
              <p className="font-bold text-amber-800">طلبات دفعات معلقة</p>

              <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
                لديك {pendingRequestsCount}{' '}
                {pendingRequestsCount === 1
                  ? 'طلب بانتظار المراجعة'
                  : 'طلبات بانتظار المراجعة'}
              </p>
            </div>
          </div>

          <span className="shrink-0 text-xs font-bold text-blue-600 sm:text-sm">
            عرض الكل
          </span>
        </Link>
      ) : null}

      {/* ======================================================
          RECENT ACTIVITY
      ====================================================== */}
      <div className="mt-5 space-y-5">
        {/* آخر المشتريات */}
        <section>
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Icon icon={ShoppingBag} size={18} className="text-blue-600" />
              {messages.dashboard.recentPurchases}
            </h2>
          </div>

          {recentPurchases.length === 0 ? (
            <EmptyState title={messages.dashboard.noPurchases} />
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              {recentPurchases.map((purchase, index) => (
                <Link
                  key={purchase.id}
                  href={`/customers/${purchase.customer_id}`}
                  className={`flex items-center justify-between gap-3 px-4 py-3 transition hover:bg-blue-50/50 ${
                    index !== recentPurchases.length - 1
                      ? 'border-b border-slate-100'
                      : ''
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                      <Icon icon={ShoppingBag} size={17} />
                    </span>

                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900">
                        {purchase.item_name}
                      </p>

                      <p className="truncate text-xs text-slate-500">
                        {purchase.customer_name}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 text-left">
                    <p dir="ltr" className="font-bold text-amber-600">
                      {formatCurrency(purchase.total_amount)}
                    </p>

                    <p dir="ltr" className="mt-0.5 text-[11px] text-slate-400">
                      {formatDate(purchase.purchase_date)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* آخر الدفعات */}
        <section>
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Icon icon={CreditCard} size={18} className="text-blue-600" />
              {messages.dashboard.recentPayments}
            </h2>
          </div>

          {recentPayments.length === 0 ? (
            <EmptyState title={messages.dashboard.noPayments} />
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              {recentPayments.map((payment, index) => (
                <Link
                  key={payment.id}
                  href={`/customers/${payment.customer_id}`}
                  className={`flex items-center justify-between gap-3 px-4 py-3 transition hover:bg-blue-50/50 ${
                    index !== recentPayments.length - 1
                      ? 'border-b border-slate-100'
                      : ''
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                      <Icon icon={CreditCard} size={17} />
                    </span>

                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900">
                        {payment.customer_name}
                      </p>

                      <p className="truncate text-xs text-slate-500">
                        {payment.payment_method}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 text-left">
                    <p dir="ltr" className="font-bold text-emerald-600">
                      {formatCurrency(payment.amount)}
                    </p>

                    <p dir="ltr" className="mt-0.5 text-[11px] text-slate-400">
                      {formatDate(payment.payment_date)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </PageContainer>
  );
}
