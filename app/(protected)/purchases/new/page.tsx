import Link from 'next/link';

import { PurchaseForm } from '@/components/transactions/PurchaseForm';
import { PageContainer } from '@/components/layout/PageContainer';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { requireUser } from '@/lib/auth';

export default async function NewPurchasePage() {
  const { userId, supabase } = await requireUser();

  const { data: customers, error } = await supabase
    .from('customers')
    .select('id, name, phone')
    .eq('owner_id', userId)
    .eq('is_active', true)
    .order('name', { ascending: true });

  if (error) {
    throw new Error('تعذر تحميل قائمة الزبائن');
  }

  return (
    <PageContainer
      title="إضافة عملية شراء"
      actions={
        <Link
          href="/dashboard"
          className="text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          رجوع
        </Link>
      }
    >
      {!customers || customers.length === 0 ? (
        <div className="space-y-4">
          <EmptyState
            title="لا يوجد زبائن"
            description="أضف زبونًا أولًا، ثم يمكنك تسجيل المشتريات عليه."
          />

          <div className="text-center">
            <Link
              href="/customers/new"
              className="inline-flex rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              إضافة زبون
            </Link>
          </div>
        </div>
      ) : (
        <Card>
          <PurchaseForm customers={customers} />
        </Card>
      )}
    </PageContainer>
  );
}