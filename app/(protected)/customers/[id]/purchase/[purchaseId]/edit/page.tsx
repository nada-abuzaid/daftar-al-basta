import { notFound } from 'next/navigation';

import { PageContainer } from '@/components/layout/PageContainer';
import { PurchaseForm } from '@/components/transactions/PurchaseForm';
import { requireUser } from '@/lib/auth';
import { getCustomers } from '@/lib/queries/customers';

type PageProps = {
  params: Promise<{
    id: string;
    purchaseId: string;
  }>;
};

export default async function EditPurchasePage({
  params,
}: PageProps) {
  const { id, purchaseId } = await params;

  const { userId, supabase } = await requireUser();

  const [customers, purchaseResult] =
    await Promise.all([
      getCustomers(supabase, userId, {
        isActive: true,
      }),

      supabase
        .from('purchases')
        .select('*')
        .eq('id', purchaseId)
        .eq('customer_id', id)
        .eq('owner_id', userId)
        .maybeSingle(),
    ]);

  const purchase = purchaseResult.data;

  if (!purchase) {
    notFound();
  }

  return (
    <PageContainer title="تعديل عملية الشراء">
      <PurchaseForm
        customers={customers}
        mode="edit"
        purchase={purchase}
      />
    </PageContainer>
  );
}