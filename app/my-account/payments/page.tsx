import { redirect } from 'next/navigation';
import { CreditCard } from 'lucide-react';

import { getCustomerSession } from '@/lib/customer-session';
import { createAdminClient } from '@/lib/supabase/admin';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/Icon';
import { formatCurrency, formatDate } from '@/lib/utils/format';

export default async function CustomerPaymentsPage() {
  const session = await getCustomerSession();

  if (!session) {
    redirect('/customer-login');
  }

  const admin = createAdminClient();

  const { data: customer } = await admin
    .from('customers')
    .select('id, owner_id, is_active, login_enabled')
    .eq('id', session.customerId)
    .eq('owner_id', session.ownerId)
    .maybeSingle();

  if (
    !customer ||
    !customer.is_active ||
    !customer.login_enabled
  ) {
    redirect('/customer-login');
  }

  const { data, error } = await admin
    .from('payments')
    .select(
      'id, amount, payment_method, notes, payment_date',
    )
    .eq('customer_id', customer.id)
    .eq('owner_id', customer.owner_id)
    .order('payment_date', { ascending: false });

  if (error) {
    throw new Error('تعذر تحميل الدفعات.');
  }

  const payments = data ?? [];

  return (
    <div className="mx-auto max-w-3xl p-4">
      <div className="mb-5">
        <h1 className="flex items-center gap-2 text-xl font-bold text-slate-900">
          <Icon
            icon={CreditCard}
            size={22}
            className="text-blue-600"
          />
          الدفعات
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          جميع الدفعات المسجلة على حسابك
        </p>
      </div>

      {payments.length === 0 ? (
        <EmptyState title="لا توجد دفعات مسجلة." />
      ) : (
        <div className="space-y-2">
          {payments.map((payment) => (
            <Card key={payment.id}>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-bold text-slate-900">
                    {payment.payment_method}
                  </p>

                  <p
                    dir="ltr"
                    className="mt-1 w-fit text-xs text-slate-400"
                  >
                    {formatDate(payment.payment_date)}
                  </p>

                  {payment.notes ? (
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {payment.notes}
                    </p>
                  ) : null}
                </div>

                <p
                  dir="ltr"
                  className="shrink-0 font-bold text-emerald-600"
                >
                  {formatCurrency(payment.amount)}
                </p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}