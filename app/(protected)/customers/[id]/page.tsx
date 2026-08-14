import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ShoppingCart,
  CreditCard,
  Pencil,
  ShoppingBag,
  Wallet,
  User,
} from 'lucide-react';
import { SmsButton } from '@/components/sms/SmsButton';
import { PageContainer } from '@/components/layout/PageContainer';
import { WhatsAppButton } from '@/components/whatsapp/WhatsAppButton';
import { Alert } from '@/components/ui/Alert';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { StatCard } from '@/components/ui/StatCard';
import { Icon } from '@/components/ui/Icon';
import { requireUser } from '@/lib/auth';
import { messages } from '@/lib/messages/ar';
import { getProfile } from '@/lib/queries/dashboard';
import { CustomerAccountForm } from '@/components/customers/CustomerAccountForm';
import { formatDisplayPhone } from '@/lib/utils/phone';
import {
  getCustomerBalance,
  getCustomerById,
  getCustomerPayments,
  getCustomerPurchases,
} from '@/lib/queries/customers';
import { formatCurrency, formatDate } from '@/lib/utils/format';
import { buildWhatsAppStatement } from '@/lib/utils/whatsapp';
import { CustomerPasswordCard } from '@/components/customers/CustomerPasswordCard';
import { DeletePurchaseButton } from '@/components/transactions/DeletePurchaseButton';

type CustomerDetailPageProps = {
  params: Promise<{ id: string }>;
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
    <PageContainer
      title={customer.name}
      actions={
        <Link
          href="/customers"
          className="text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          {messages.common.back}
        </Link>
      }
    >
      {!customer.is_active ? (
        <div className="mb-3">
          <Alert variant="info">{messages.customerDetail.inactive}</Alert>
        </div>
      ) : null}

      <Card className="mb-3">
        <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Icon icon={User} size={16} className="text-blue-600" />
          {messages.customerDetail.info}
        </h2>
        <dl className="space-y-1.5 text-sm">
          {customer.phone ? (
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">{messages.customers.phone}</dt>
              <dd dir="ltr">{formatDisplayPhone(customer.phone)}</dd>
            </div>
          ) : null}
          {customer.address ? (
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">{messages.customers.address}</dt>
              <dd className="text-left">{customer.address}</dd>
            </div>
          ) : null}
          {customer.notes ? (
            <div>
              <dt className="text-slate-500">{messages.customers.notes}</dt>
              <dd className="mt-0.5 text-slate-800">{customer.notes}</dd>
            </div>
          ) : null}
        </dl>
      </Card>

      <Card className="mb-3">
        <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Icon icon={User} size={16} className="text-blue-600" />
          حساب دخول الزبون
        </h2>

        {customer.login_enabled && customer.password_hash ? (
          <div className="space-y-3">
            <Alert variant="success">هذا الزبون لديه حساب دخول مفعّل.</Alert>

            <CustomerPasswordCard
              customerId={customer.id}
              hasStoredPassword={Boolean(customer.password_encrypted)}
            />
          </div>
        ) : (
          <CustomerAccountForm
            customerId={customer.id}
            defaultPhone={formatDisplayPhone(customer.phone)}
          />
        )}
      </Card>

      <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <StatCard
          label={messages.customerDetail.totalPurchases}
          value={formatCurrency(balance?.total_purchases ?? 0)}
          icon={ShoppingBag}
        />
        <StatCard
          label={messages.customerDetail.totalPayments}
          value={formatCurrency(balance?.total_payments ?? 0)}
          accent="success"
          icon={CreditCard}
        />
        <StatCard
          label={messages.customerDetail.remainingBalance}
          value={formatCurrency(balance?.remaining_balance ?? 0)}
          accent="warning"
          icon={Wallet}
        />
      </div>

      {customer.is_active ? (
        <div className="mb-4 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          <Link
            href={`/customers/${customer.id}/purchase/new`}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2.5 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-amber-700"
          >
            <Icon icon={ShoppingCart} size={16} />
            {messages.customerDetail.addPurchase}
          </Link>
          <Link
            href={`/customers/${customer.id}/payment/new`}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <Icon icon={CreditCard} size={16} />
            {messages.customerDetail.addPayment}
          </Link>
          <WhatsAppButton
            phone={formatDisplayPhone(customer.phone)}
            message={whatsappMessage}
          />
          <SmsButton phone={customer.phone} message={whatsappMessage} />
          <Link
            href={`/customers/${customer.id}/edit`}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Icon icon={Pencil} size={16} />
            {messages.customers.edit}
          </Link>
        </div>
      ) : null}

      <section className="mb-4">
        <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Icon icon={ShoppingBag} size={16} className="text-blue-600" />
          {messages.customerDetail.purchaseHistory}
        </h2>
        {purchases.length === 0 ? (
          <EmptyState title={messages.customerDetail.noPurchases} />
        ) : (
          <div className="space-y-1.5">
            {purchases.map((purchase) => (
              <Card key={purchase.id}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900">
                      {purchase.item_name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {formatDate(purchase.purchase_date)}
                    </p>
                    {purchase.notes ? (
                      <p className="mt-1 text-sm text-slate-600">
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
                  <p className="font-bold text-amber-600">
                    {formatCurrency(purchase.total_amount)}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Icon icon={CreditCard} size={16} className="text-blue-600" />
          {messages.customerDetail.paymentHistory}
        </h2>
        {payments.length === 0 ? (
          <EmptyState title={messages.customerDetail.noPayments} />
        ) : (
          <div className="space-y-1.5">
            {payments.map((payment) => (
              <Card key={payment.id}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900">
                      {payment.payment_method}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {formatDate(payment.payment_date)}
                    </p>
                    {payment.notes ? (
                      <p className="mt-1 text-sm text-slate-600">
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
    </PageContainer>
  );
}
