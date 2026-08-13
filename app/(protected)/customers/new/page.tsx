import Link from "next/link";

import { CustomerForm } from "@/components/customers/CustomerForm";
import { PageContainer } from "@/components/layout/PageContainer";
import { Card } from "@/components/ui/Card";
import { messages } from "@/lib/messages/ar";

export default function NewCustomerPage() {
  return (
    <PageContainer
      title={messages.customers.add}
      actions={
        <Link href="/customers" className="text-sm font-medium text-blue-600 hover:text-blue-700">
          {messages.common.back}
        </Link>
      }
    >
      <Card>
        <CustomerForm mode="create" />
      </Card>
    </PageContainer>
  );
}
