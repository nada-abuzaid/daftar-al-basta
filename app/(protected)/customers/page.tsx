import Link from 'next/link';
import { Suspense } from 'react';
import { UserPlus, Users } from 'lucide-react';

import { CustomerSearch } from '@/components/customers/CustomerSearch';
import { PageContainer } from '@/components/layout/PageContainer';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Spinner } from '@/components/ui/Spinner';
import { Icon } from '@/components/ui/Icon';
import { requireUser } from '@/lib/auth';
import { messages } from '@/lib/messages/ar';
import {
  getCustomerBalancesForIds,
  getCustomers,
} from '@/lib/queries/customers';
import { formatCurrency } from '@/lib/utils/format';
import { formatDisplayPhone } from '@/lib/utils/phone';

type CustomersPageProps = {
  searchParams: Promise<{ q?: string }>;
};

export default async function CustomersPage({
  searchParams,
}: CustomersPageProps) {
  const { q } = await searchParams;
  const { userId, supabase } = await requireUser();
  const customers = await getCustomers(supabase, userId, {
    isActive: true,
    query: q,
  });
  const balances = await getCustomerBalancesForIds(
    supabase,
    userId,
    customers.map((customer) => customer.id),
  );
  const balanceMap = new Map(
    balances.map((row) => [row.id, row.remaining_balance]),
  );

  return (
    <PageContainer
      title={messages.customers.title}
      actions={
        <Link
          href="/customers/new"
          className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <Icon icon={UserPlus} size={18} />
          {messages.customers.add}
        </Link>
      }
    >
      <div className="mb-4 space-y-3">
        <Suspense fallback={<Spinner />}>
          <CustomerSearch />
        </Suspense>
        <Link
          href="/customers/archived"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          <Icon icon={Users} size={16} />
          {messages.customers.archived}
        </Link>
      </div>

      {customers.length === 0 ? (
        <EmptyState title={messages.customers.empty} />
      ) : (
        <div className="flex flex-col gap-3">
          {customers.map((customer) => {
            const balance = Number(balanceMap.get(customer.id) ?? 0);

            return (
              <Link key={customer.id} href={`/customers/${customer.id}`}>
                <Card
                  interactive
                  className="transition hover:border-blue-200 hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-right font-semibold text-slate-900">
                        {customer.name}
                      </p>
                      {customer.phone ? (
                        <p
                          dir="ltr"
                          className="ml-auto w-fit whitespace-nowrap text-right text-sm text-slate-500"
                        >
                          {formatDisplayPhone(customer.phone)}
                        </p>
                      ) : null}
                    </div>
                    <div className="text-left">
                      <p className="text-xs text-slate-500">
                        {messages.customers.balance}
                      </p>
                      <p
                        className={`font-bold ${balance > 0 ? 'text-amber-600' : 'text-emerald-600'}`}
                      >
                        {formatCurrency(balance)}
                      </p>
                    </div>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </PageContainer>
  );
}
