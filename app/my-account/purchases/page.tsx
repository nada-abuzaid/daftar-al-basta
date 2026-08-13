import { redirect } from 'next/navigation';
import { ShoppingBag } from 'lucide-react';

import { getCustomerSession } from '@/lib/customer-session';
import { createAdminClient } from '@/lib/supabase/admin';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/Icon';
import { formatCurrency, formatDate } from '@/lib/utils/format';

export default async function CustomerPurchasesPage() {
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
    .from('purchases')
    .select(
      'id, item_name, quantity, unit, total_amount, notes, purchase_date',
    )
    .eq('customer_id', customer.id)
    .eq('owner_id', customer.owner_id)
    .order('purchase_date', { ascending: false });

  if (error) {
    throw new Error('تعذر تحميل المشتريات.');
  }

  const purchases = data ?? [];

  return (
    <div className="mx-auto max-w-3xl p-4">
      <div className="mb-5">
        <h1 className="flex items-center gap-2 text-xl font-bold text-slate-900">
          <Icon
            icon={ShoppingBag}
            size={22}
            className="text-blue-600"
          />
          المشتريات
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          جميع المشتريات المسجلة على حسابك
        </p>
      </div>

      {purchases.length === 0 ? (
        <EmptyState title="لا توجد مشتريات مسجلة." />
      ) : (
        <div className="space-y-2">
          {purchases.map((purchase) => (
            <Card key={purchase.id}>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-bold text-slate-900">
                    {purchase.item_name}
                  </p>

                  <p className="mt-0.5 text-sm text-slate-500">
                    {purchase.quantity} {purchase.unit}
                  </p>

                  <p
                    dir="ltr"
                    className="mt-1 w-fit text-xs text-slate-400"
                  >
                    {formatDate(purchase.purchase_date)}
                  </p>

                  {purchase.notes ? (
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {purchase.notes}
                    </p>
                  ) : null}
                </div>

                <p
                  dir="ltr"
                  className="shrink-0 font-bold text-amber-600"
                >
                  {formatCurrency(purchase.total_amount)}
                </p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}