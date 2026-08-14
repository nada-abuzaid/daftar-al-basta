import Link from 'next/link';
import { Clock, CircleCheck, CircleX, Receipt, Check, X } from 'lucide-react';

import { PageContainer } from '@/components/layout/PageContainer';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/Icon';
import { requireUser } from '@/lib/auth';
import {
  approvePaymentRequestAction,
  getPaymentReceiptSignedUrl,
  rejectPaymentRequestAction,
} from '@/lib/actions/payment-requests';
import { formatCurrency, formatDate } from '@/lib/utils/format';
import { formatDisplayPhone } from '@/lib/utils/phone';

export default async function PaymentRequestsPage() {
  const { userId, supabase } = await requireUser();

  const { data: requests, error } = await supabase
    .from('payment_requests')
    .select(
      `
      id,
      amount,
      transfer_method,
      receipt_path,
      customer_notes,
      owner_notes,
      status,
      created_at,
      reviewed_at,
      customer_id,
      customers (
        name,
        phone
      )
    `,
    )
    .eq('owner_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error('تعذر تحميل طلبات الدفعات');
  }

  const requestList = requests ?? [];

  return (
    <PageContainer
      title="طلبات الدفعات"
      actions={
        <Link
          href="/dashboard"
          className="text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          رجوع
        </Link>
      }
    >
      {requestList.length === 0 ? (
        <EmptyState title="لا توجد طلبات دفعات حتى الآن." />
      ) : (
        <div className="space-y-3">
          {requestList.map((request) => {
            const customer = Array.isArray(request.customers)
              ? request.customers[0]
              : request.customers;

            async function approveAction(formData: FormData) {
              'use server';

              await approvePaymentRequestAction(request.id, null, formData);
            }

            async function rejectAction(formData: FormData) {
              'use server';

              await rejectPaymentRequestAction(request.id, null, formData);
            }

            return (
              <Card key={request.id}>
                <div className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">
                        {customer?.name ?? 'زبون غير معروف'}
                      </h2>

                      {customer?.phone ? (
                        <p
                          dir="ltr"
                          className="mt-0.5 text-left text-sm text-slate-500"
                        >
                          {formatDisplayPhone(customer.phone)}
                        </p>
                      ) : null}

                      <p className="mt-1 text-xs text-slate-400">
                        {formatDate(request.created_at)}
                      </p>
                    </div>

                    <div className="text-left">
                      <p className="text-lg font-bold text-blue-600">
                        {formatCurrency(request.amount)}
                      </p>

                      <p className="mt-0.5 text-sm text-slate-500">
                        {request.transfer_method}
                      </p>
                    </div>
                  </div>

                  <StatusBadge status={request.status} />

                  {request.customer_notes ? (
                    <div className="rounded-xl bg-slate-50 p-2.5">
                      <p className="mb-0.5 text-xs font-semibold text-slate-500">
                        ملاحظات الزبون
                      </p>

                      <p className="text-sm text-slate-700">
                        {request.customer_notes}
                      </p>
                    </div>
                  ) : null}

                  <ReceiptButton requestId={request.id} />

                  {request.status === 'pending' ? (
                    <div className="grid gap-2.5 md:grid-cols-2">
                      <form action={approveAction} className="space-y-2">
                        <textarea
                          name="owner_notes"
                          rows={2}
                          placeholder="ملاحظة اختيارية عند القبول"
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />

                        <button
                          type="submit"
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98]"
                        >
                          <Icon icon={Check} size={16} />
                          قبول وتسجيل الدفعة
                        </button>
                      </form>

                      <form action={rejectAction} className="space-y-2">
                        <textarea
                          name="owner_notes"
                          rows={2}
                          required
                          placeholder="سبب الرفض"
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                        />

                        <button
                          type="submit"
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 font-bold text-white shadow-sm transition hover:bg-red-700 active:scale-[0.98]"
                        >
                          <Icon icon={X} size={16} />
                          رفض الطلب
                        </button>
                      </form>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-slate-50 p-2.5">
                      <p className="text-sm text-slate-600">
                        تمت مراجعة الطلب
                        {request.reviewed_at
                          ? ` بتاريخ ${formatDate(request.reviewed_at)}`
                          : ''}
                      </p>

                      {request.owner_notes ? (
                        <p className="mt-1 text-sm text-slate-700">
                          ملاحظة صاحب البسطة: {request.owner_notes}
                        </p>
                      ) : null}
                    </div>
                  )}

                  <Link
                    href={`/customers/${request.customer_id}`}
                    className="inline-block text-sm font-semibold text-blue-600 hover:underline"
                  >
                    فتح حساب الزبون
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </PageContainer>
  );
}

function StatusBadge({
  status,
}: {
  status: 'pending' | 'approved' | 'rejected';
}) {
  const styles = {
    pending: 'bg-amber-50 text-amber-700',
    approved: 'bg-emerald-50 text-emerald-700',
    rejected: 'bg-red-50 text-red-700',
  };

  const labels = {
    pending: 'قيد المراجعة',
    approved: 'تمت الموافقة',
    rejected: 'مرفوض',
  };

  const icons = {
    pending: Clock,
    approved: CircleCheck,
    rejected: CircleX,
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[status]}`}
    >
      <Icon icon={icons[status]} size={14} />
      {labels[status]}
    </span>
  );
}

async function ReceiptButton({ requestId }: { requestId: string }) {
  const result = await getPaymentReceiptSignedUrl(requestId);

  if (!result.success || !result.url) {
    return (
      <p className="text-sm text-red-600">تعذر تحميل صورة إشعار التحويل.</p>
    );
  }

  return (
    <a
      href={result.url}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
    >
      <Icon icon={Receipt} size={16} className="text-blue-600" />
      عرض صورة إشعار التحويل
    </a>
  );
}
