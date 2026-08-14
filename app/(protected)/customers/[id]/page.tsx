import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ShoppingCart,
  CreditCard,
  Pencil,
  ShoppingBag,
  Wallet,
  User,
  ArrowRight,
} from 'lucide-react';

import { SmsButton } from '@/components/sms/SmsButton';
import { WhatsAppButton } from '@/components/whatsapp/WhatsAppButton';
import { Alert } from '@/components/ui/Alert';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/Icon';

import { requireUser } from '@/lib/auth';
import { messages } from '@/lib/messages/ar';
import { getProfile } from '@/lib/queries/dashboard';
import { formatDisplayPhone } from '@/lib/utils/phone';

import {
  getCustomerBalance,
  getCustomerById,
  getCustomerPayments,
  getCustomerPurchases,
} from '@/lib/queries/customers';

import { formatCurrency, formatDate } from '@/lib/utils/format';

import { buildWhatsAppStatement } from '@/lib/utils/whatsapp';

import { DeletePurchaseButton } from '@/components/transactions/DeletePurchaseButton';
import { CustomerPasswordCard } from '@/components/customers/CustomerPasswordCard';

type CustomerDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function CustomerDetailPage({
  params,
}: CustomerDetailPageProps) {
  const { id } = await params;

  const { userId, supabase } = await requireUser();

  const [customer, balance, purchases, payments, profile] = await Promise.all([
    getCustomerById(supabase, userId, id),
    getCustomerBalance(supabase, userId, id),
    getCustomerPurchases(supabase, userId, id),
    getCustomerPayments(supabase, userId, id),
    getProfile(supabase, userId),
  ]);

  if (!customer) {
    notFound();
  }

  const whatsappMessage = buildWhatsAppStatement({
    customerName: customer.name,
    shopName: profile?.shop_name,

    totalPurchases: Number(balance?.total_purchases ?? 0),

    totalPayments: Number(balance?.total_payments ?? 0),

    remainingBalance: Number(balance?.remaining_balance ?? 0),

    recentPurchases: purchases.slice(0, 3).map((purchase) => ({
      item_name: purchase.item_name,
      total_amount: Number(purchase.total_amount),
      purchase_date: purchase.purchase_date,
    })),

    recentPayments: payments.slice(0, 3).map((payment) => ({
      amount: Number(payment.amount),
      payment_date: payment.payment_date,
    })),
  });

  return (
    <div className="min-h-screen bg-slate-50 pb-28">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-500 to-blue-400 pb-18 text-white">
        {/* زخارف */}
        <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-white/10" />

        <div className="pointer-events-none absolute -left-24 bottom-0 h-52 w-52 rounded-full bg-white/10" />

        <div className="relative mx-auto max-w-5xl px-4 pb-2 pt-4">
          {/* رجوع */}
          <Link
            href="/customers"
            className="mb-5 inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-2 text-sm font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/25"
          >
            <Icon icon={ArrowRight} size={17} />
            رجوع
          </Link>

          <div className="relative mx-auto flex max-w-xl flex-col items-center text-center">
              <div className="flex mb-4 h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-blue-600 shadow-sm">
                <Icon icon={User} size={30} />
            </div>

            <h1 className="mt-1 truncate text-2xl font-bold text-white">
              {customer.name}
            </h1>
          </div>
        </div>
      </section>

      {/* محتوى الصفحة */}
      <main className="relative mx-auto -mt-14 max-w-5xl px-4">
        {!customer.is_active ? (
          <div className="mb-3">
            <Alert variant="info">{messages.customerDetail.inactive}</Alert>
          </div>
        ) : null}

        {/* معلومات الزبون */}
        <Card className="mb-4 rounded-3xl bg-white shadow-md">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Icon icon={User} size={18} />
            </div>

            <h2 className="font-bold text-slate-900">معلومات الزبون</h2>
          </div>

          <dl className="space-y-3 text-sm">
            {customer.phone ? (
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">{messages.customers.phone}</dt>

                <dd dir="ltr" className="font-medium text-slate-900">
                  {formatDisplayPhone(customer.phone)}
                </dd>
              </div>
            ) : null}

            {customer.address ? (
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">{messages.customers.address}</dt>

                <dd className="text-left font-medium text-slate-900">
                  {customer.address}
                </dd>
              </div>
            ) : null}

            {customer.notes ? (
              <div>
                <dt className="text-slate-500">{messages.customers.notes}</dt>

                <dd className="mt-1 text-slate-800">{customer.notes}</dd>
              </div>
            ) : null}

            <CustomerPasswordCard
              customerId={customer.id}
              hasStoredPassword={Boolean(customer.password_encrypted)}
            />
          </dl>
        </Card>

        {/* الإحصائيات */}
        <div className="mb-5 overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-100">
          <div className="grid grid-cols-3 divide-x divide-slate-100">
            {/* المشتريات */}
            <div className="flex min-w-0 flex-col items-center justify-center px-2 py-5 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <Icon icon={ShoppingBag} size={24} />
              </div>

              <p className="text-xs font-semibold leading-5 text-slate-600">
                {messages.customerDetail.totalPurchases}
              </p>

              <p className="mt-2 text-lg font-bold text-blue-600">
                {formatCurrency(balance?.total_purchases ?? 0)}
              </p>
            </div>

            {/* الدفعات */}
            <div className="flex min-w-0 flex-col items-center justify-center px-2 py-5 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <Icon icon={CreditCard} size={24} />
              </div>

              <p className="text-xs font-semibold leading-5 text-slate-600">
                {messages.customerDetail.totalPayments}
              </p>

              <p className="mt-2 text-lg font-bold text-emerald-600">
                {formatCurrency(balance?.total_payments ?? 0)}
              </p>
            </div>

            {/* المتبقي */}
            <div className="flex min-w-0 flex-col items-center justify-center px-2 py-5 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                <Icon icon={Wallet} size={24} />
              </div>

              <p className="text-xs font-semibold leading-5 text-slate-600">
                {messages.customerDetail.remainingBalance}
              </p>

              <p className="mt-2 text-lg font-bold text-amber-600">
                {formatCurrency(balance?.remaining_balance ?? 0)}
              </p>
            </div>
          </div>
        </div>

        {/* الإجراءات */}
        {customer.is_active ? (
          <div className="mb-6 grid grid-cols-2 gap-2">
            {/* شراء */}
            <Link
              href={`/customers/${customer.id}/purchase/new`}
              className="flex items-center justify-center gap-2 rounded-2xl bg-amber-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-amber-700 active:scale-[0.98]"
            >
              <Icon icon={ShoppingCart} size={18} />
              إضافة شراء
            </Link>

            {/* دفعة */}
            <Link
              href={`/customers/${customer.id}/payment/new`}
              className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98]"
            >
              <Icon icon={CreditCard} size={18} />
              إضافة دفعة
            </Link>

            {/* واتساب */}
            <WhatsAppButton phone={customer.phone} message={whatsappMessage} />

            {/* SMS */}
            <SmsButton phone={customer.phone} message={whatsappMessage} />

            {/* تعديل */}
            <Link
              href={`/customers/${customer.id}/edit`}
              className="col-span-2 flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              <Icon icon={Pencil} size={17} />
              تعديل بيانات الزبون
            </Link>
          </div>
        ) : null}

        {/* سجل المشتريات */}
        <section className="mb-6">
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
            <Icon icon={ShoppingBag} size={19} className="text-blue-600" />

            {messages.customerDetail.purchaseHistory}
          </h2>

          {purchases.length === 0 ? (
            <EmptyState title={messages.customerDetail.noPurchases} />
          ) : (
            <div className="space-y-3">
              {purchases.map((purchase) => (
                <Card key={purchase.id} className="rounded-2xl">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-slate-900">
                        {purchase.item_name}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {formatDate(purchase.purchase_date)}
                      </p>

                      {purchase.notes ? (
                        <p className="mt-2 text-sm leading-6 text-slate-600">
                          {purchase.notes}
                        </p>
                      ) : null}

                      <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3">
                        <Link
                          href={`/customers/${customer.id}/purchase/${purchase.id}/edit`}
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
                        >
                          <Icon icon={Pencil} size={14} />
                          تعديل
                        </Link>

                        <DeletePurchaseButton purchaseId={purchase.id} />
                      </div>
                    </div>

                    <p className="shrink-0 font-bold text-amber-600">
                      {formatCurrency(purchase.total_amount)}
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* سجل الدفعات */}
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
            <Icon icon={CreditCard} size={19} className="text-blue-600" />

            {messages.customerDetail.paymentHistory}
          </h2>

          {payments.length === 0 ? (
            <EmptyState title={messages.customerDetail.noPayments} />
          ) : (
            <div className="space-y-3">
              {payments.map((payment) => (
                <Card key={payment.id} className="rounded-2xl">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-slate-900">
                        {payment.payment_method}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {formatDate(payment.payment_date)}
                      </p>

                      {payment.notes ? (
                        <p className="mt-2 text-sm text-slate-600">
                          {payment.notes}
                        </p>
                      ) : null}
                    </div>

                    <p className="font-bold text-emerald-600">
                      {formatCurrency(payment.amount)}
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
