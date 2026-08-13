import Link from "next/link";
import { notFound } from "next/navigation";

import { PaymentForm } from "@/components/transactions/PaymentForm";
import { PageContainer } from "@/components/layout/PageContainer";
import { Card } from "@/components/ui/Card";
import { Alert } from "@/components/ui/Alert";
import { requireUser } from "@/lib/auth";
import { messages } from "@/lib/messages/ar";
import { getCustomerById } from "@/lib/queries/customers";

type NewPaymentPageProps = {
  params: Promise<{ id: string }>;
};

export default async function NewPaymentPage({ params }: NewPaymentPageProps) {
  const { id } = await params;
  const { userId, supabase } = await requireUser();
  const customer = await getCustomerById(supabase, userId, id);

  if (!customer) {
    notFound();
  }

  if (!customer.is_active) {
    return (
      <PageContainer title={messages.payment.title}>
        <Alert variant="error">{messages.payment.inactiveCustomer}</Alert>
        <Link
          href={`/customers/${id}`}
          className="text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          {messages.common.back}
        </Link>
      </PageContainer>
    );
  }

  return (
    <PageContainer
      title={messages.payment.title}
      description={customer.name}
      actions={
        <Link href={`/customers/${id}`} className="text-sm font-medium text-blue-600 hover:text-blue-700">
          {messages.common.back}
        </Link>
      }
    >
      <Card>
        <PaymentForm customerId={customer.id} />
      </Card>
    </PageContainer>
  );
}
