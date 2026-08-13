import { redirect } from 'next/navigation';
import Link from 'next/link';
import {
  Wallet,
  ShoppingBag,
  CreditCard,
  Send,
  Clock,
  CircleCheck,
  CircleX,
  Inbox,
} from 'lucide-react';

import { getCustomerSession } from '@/lib/customer-session';
import { createAdminClient } from '@/lib/supabase/admin';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { StatCard } from '@/components/ui/StatCard';
import { Icon } from '@/components/ui/Icon';
import { formatCurrency, formatDate } from '@/lib/utils/format';
import type { PaymentRequestStatus } from '@/lib/types/database';

export default async function MyAccountPage() {
  const session = await getCustomerSession();

  if (!session) {
    redirect('/customer-login');
  }

  const admin = createAdminClient();

  const { data: customer, error: customerError } = await admin
    .from('customers')
    .select('id, owner_id, name, phone, is_active, login_enabled')
    .eq('id', session.customerId)
    .eq('owner_id', session.ownerId)
    .maybeSingle();

  if (
    customerError ||
    !customer ||
    !customer.is_active ||
    !customer.login_enabled
  ) {
    redirect('/customer-login');
  }

  const [
    balanceResult,
    purchasesResult,
    paymentsResult,
    paymentRequestsResult,
  ] = await Promise.all([
    admin
      .from('customer_balances')
      .select('*')
      .eq('id', customer.id)
      .eq('owner_id', customer.owner_id)
      .maybeSingle(),

    admin
      .from('purchases')
      .select('*')
      .eq('customer_id', customer.id)
      .eq('owner_id', customer.owner_id)
      .order('purchase_date', { ascending: false }),

    admin
      .from('payments')
      .select('*')
      .eq('customer_id', customer.id)
      .eq('owner_id', customer.owner_id)
      .order('payment_date', { ascending: false }),

    admin
      .from('payment_requests')
      .select(
        `
        id,
        amount,
        transfer_method,
        status,
        customer_notes,
        owner_notes,
        created_at,
        reviewed_at
      `,
      )
      .eq('customer_id', customer.id)
      .eq('owner_id', customer.owner_id)
      .order('created_at', { ascending: false })
      .limit(5),
  ]);

  const balance = balanceResult.data;
  const purchases = purchasesResult.data ?? [];
  const payments = paymentsResult.data ?? [];
  const paymentRequests = paymentRequestsResult.data ?? [];

  return (
    <div className="mx-auto max-w-3xl p-4">
      {/* ترحيب */}
      <div className="mb-5 rounded-2xl border border-blue-100 bg-white p-4 shadow-sm">
        <p className="text-sm font-medium text-blue-600">أهلًا بك</p>

        <h1 className="mt-1 text-xl font-bold text-slate-900">
          {customer.name}
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          تابعي مشترياتك ودفعاتك وحالة طلبات الدفع من مكان واحد.
        </p>
      </div>

      {/* الإحصائيات */}
      <div className="mb-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <StatCard
          label="إجمالي المشتريات"
          value={formatCurrency(balance?.total_purchases ?? 0)}
          icon={ShoppingBag}
        />

        <StatCard
          label="إجمالي الدفعات"
          value={formatCurrency(balance?.total_payments ?? 0)}
          accent="success"
          icon={CreditCard}
        />

        <StatCard
          label="المبلغ المتبقي"
          value={formatCurrency(balance?.remaining_balance ?? 0)}
          accent="warning"
          icon={Wallet}
        />
      </div>

      {/* زر إرسال طلب دفعة */}
      <section className="mb-5">
        <Link
          href="/my-account/payment-request"
          className="flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-5 py-3.5 text-center font-bold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.98]"
        >
          <Icon icon={Send} size={20} />
          إرسال طلب دفعة
        </Link>

        <p className="mt-1.5 text-center text-sm text-slate-500">
          ارفع صورة التحويل ليقوم صاحب البسطة بمراجعته وتسجيل الدفعة.
        </p>
      </section>

      {/* طلبات الدفعات */}
      <section className="mb-5">
        <h2 className="mb-2.5 flex items-center gap-2 text-base font-bold text-slate-900">
          <Icon icon={Inbox} size={18} className="text-blue-600" />
          طلبات الدفعات
        </h2>

        {paymentRequests.length === 0 ? (
          <EmptyState title="لم ترسل أي طلبات دفعات بعد." />
        ) : (
          <div className="space-y-2">
            {paymentRequests.map((request) => (
              <Card key={request.id}>
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-slate-900">
                        {request.transfer_method}
                      </p>

                      <p className="mt-0.5 text-xs text-slate-400">
                        {formatDate(request.created_at)}
                      </p>
                    </div>

                    <p className="font-bold text-blue-600">
                      {formatCurrency(request.amount)}
                    </p>
                  </div>

                  <CustomerRequestStatus status={request.status} />

                  {request.customer_notes ? (
                    <p className="rounded-xl bg-slate-50 p-2.5 text-sm text-slate-600">
                      ملاحظتك: {request.customer_notes}
                    </p>
                  ) : null}

                  {request.owner_notes ? (
                    <p className="rounded-xl bg-slate-50 p-2.5 text-sm text-slate-700">
                      رد صاحب البسطة: {request.owner_notes}
                    </p>
                  ) : null}
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* المشتريات */}
      <section className="mb-5">
        <h2 className="mb-2.5 flex items-center gap-2 text-base font-bold text-slate-900">
          <Icon icon={ShoppingBag} size={18} className="text-blue-600" />
          المشتريات
        </h2>

        {purchases.length === 0 ? (
          <EmptyState title="لا توجد مشتريات مسجلة." />
        ) : (
          <div className="space-y-2">
            {purchases.map((purchase) => (
              <Card key={purchase.id}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-slate-900">
                      {purchase.item_name}
                    </p>

                    <p className="text-sm text-slate-500">
                      {purchase.quantity} {purchase.unit}
                    </p>

                    <p className="mt-0.5 text-xs text-slate-400">
                      {formatDate(purchase.purchase_date)}
                    </p>

                    {purchase.notes ? (
                      <p className="mt-1 text-sm text-slate-600">
                        {purchase.notes}
                      </p>
                    ) : null}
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

      {/* الدفعات */}
      <section>
        <h2 className="mb-2.5 flex items-center gap-2 text-base font-bold text-slate-900">
          <Icon icon={CreditCard} size={18} className="text-blue-600" />
          الدفعات
        </h2>

        {payments.length === 0 ? (
          <EmptyState title="لا توجد دفعات مسجلة." />
        ) : (
          <div className="space-y-2">
            {payments.map((payment) => (
              <Card key={payment.id}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-slate-900">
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
    </div>
  );
}

function CustomerRequestStatus({ status }: { status: PaymentRequestStatus }) {
  const styles: Record<PaymentRequestStatus, string> = {
    pending: 'bg-amber-50 text-amber-700',
    approved: 'bg-emerald-50 text-emerald-700',
    rejected: 'bg-red-50 text-red-700',
  };

  const labels: Record<PaymentRequestStatus, string> = {
    pending: 'قيد المراجعة',
    approved: 'تمت الموافقة وتسجيل الدفعة',
    rejected: 'تم رفض الطلب',
  };

  const icons: Record<PaymentRequestStatus, typeof Clock> = {
    pending: Clock,
    approved: CircleCheck,
    rejected: CircleX,
  };

  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[status]}`}
    >
      <Icon icon={icons[status]} size={14} />
      {labels[status]}
    </span>
  );
}
