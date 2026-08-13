import Link from "next/link";
import { notFound } from "next/navigation";

import { ArchiveCustomerButton } from "@/components/customers/ArchiveCustomerButton";
import { CustomerForm } from "@/components/customers/CustomerForm";
import { PageContainer } from "@/components/layout/PageContainer";
import { Card } from "@/components/ui/Card";
import { requireUser } from "@/lib/auth";
import { messages } from "@/lib/messages/ar";
import { getCustomerById } from "@/lib/queries/customers";

type EditCustomerPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditCustomerPage({ params }: EditCustomerPageProps) {
  const { id } = await params;
  const { userId, supabase } = await requireUser();
  const customer = await getCustomerById(supabase, userId, id);

  if (!customer) {
    notFound();
  }

  return (
    <PageContainer
      title={messages.customers.edit}
      actions={
        <Link href={`/customers/${id}`} className="text-sm font-medium text-blue-600 hover:text-blue-700">
          {messages.common.back}
        </Link>
      }
    >
      <Card>
        <CustomerForm mode="edit" customer={customer} />
      </Card>

      {customer.is_active ? (
        <div className="mt-4">
          <ArchiveCustomerButton customerId={customer.id} customerName={customer.name} />
        </div>
      ) : null}
    </PageContainer>
  );
}
