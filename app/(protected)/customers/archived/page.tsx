import Link from 'next/link';
import { Users } from 'lucide-react';

import { PageContainer } from '@/components/layout/PageContainer';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/Icon';
import { requireUser } from '@/lib/auth';
import { messages } from '@/lib/messages/ar';
import { getCustomers } from '@/lib/queries/customers';
import { formatDisplayPhone } from '@/lib/utils/phone';

export default async function ArchivedCustomersPage() {
  const { userId, supabase } = await requireUser();
  const customers = await getCustomers(supabase, userId, { isActive: false });

  return (
    <PageContainer
      title={messages.customers.archivedTitle}
      actions={
        <Link
          href="/customers"
          className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 px-3 py-2 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
        >
          <Icon icon={Users} size={16} />
          {messages.customers.active}
        </Link>
      }
    >
      {customers.length === 0 ? (
        <EmptyState title={messages.customers.emptyArchived} />
      ) : (
        <div className="space-y-2">
          {customers.map((customer) => (
            <Link key={customer.id} href={`/customers/${customer.id}`}>
              <Card interactive>
                <p className="font-semibold text-slate-900">{customer.name}</p>
                {customer.phone ? (
                  <p
                    dir="ltr"
                    className="ml-auto w-fit whitespace-nowrap text-right text-sm text-slate-500"
                  >
                    {formatDisplayPhone(customer.phone)}
                  </p>
                ) : null}
              </Card>
            </Link>
          ))}
        </div>
      )}
    </PageContainer>
  );
}
