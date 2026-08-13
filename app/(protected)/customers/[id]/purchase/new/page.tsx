import Link from 'next/link';
import { notFound } from 'next/navigation';

import { PageContainer } from '@/components/layout/PageContainer';
import { PurchaseForm } from '@/components/transactions/PurchaseForm';
import { Card } from '@/components/ui/Card';
import { requireUser } from '@/lib/auth';
import { getActiveCustomerForOwner } from '@/lib/actions/helpers';

type NewPurchasePageProps = {
  params: Promise<{ id: string }>;
};

export default async function NewPurchasePage({
  params,
}: NewPurchasePageProps) {
  const { id } = await params;
  const { userId, supabase } = await requireUser();

  const customer = await getActiveCustomerForOwner(supabase, id, userId);

  if (!customer) {
    notFound();
  }

  const customers = [
    {
      id: customer.id,
      name: customer.name,
      phone: customer.phone,
    },
  ];

  return (
    <PageContainer
      title={`إضافة عملية شراء لـ ${customer.name}`}
      actions={
        <Link
          href={`/customers/${customer.id}`}
          className="text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          رجوع
        </Link>
      }
    >
      <Card>
        <PurchaseForm customers={customers} defaultCustomerId={customer.id} />
      </Card>
    </PageContainer>
  );
}
