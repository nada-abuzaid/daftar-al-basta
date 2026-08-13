import Link from "next/link";

import { PageContainer } from "@/components/layout/PageContainer";
import { messages } from "@/lib/messages/ar";

export default function CustomerNotFound() {
  return (
    <PageContainer title={messages.customers.notFound}>
      <Link href="/customers" className="text-sm font-medium text-blue-600 hover:text-blue-700">
        {messages.common.back}
      </Link>
    </PageContainer>
  );
}
