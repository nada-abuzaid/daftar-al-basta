import Link from "next/link";
import { CreditCard } from "lucide-react";

import { PageContainer } from "@/components/layout/PageContainer";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { requireUser } from "@/lib/auth";
import { formatCurrency, formatDate } from "@/lib/utils/format";

export default async function PaymentsPage() {
  const { userId, supabase } = await requireUser();

  const { data: payments, error: paymentsError } = await supabase
    .from("payments")
    .select(
      "id, customer_id, amount, payment_method, notes, payment_date",
    )
    .eq("owner_id", userId)
    .order("payment_date", { ascending: false });

  if (paymentsError) {
    throw new Error("تعذر تحميل الدفعات.");
  }

  const customerIds = [
    ...new Set((payments ?? []).map((payment) => payment.customer_id)),
  ];

  const { data: customers, error: customersError } =
    customerIds.length > 0
      ? await supabase
          .from("customers")
          .select("id, name")
          .eq("owner_id", userId)
          .in("id", customerIds)
      : { data: [], error: null };

  if (customersError) {
    throw new Error("تعذر تحميل بيانات الزبائن.");
  }

  const customerNames = new Map(
    (customers ?? []).map((customer) => [
      customer.id,
      customer.name,
    ]),
  );

  const paymentList = payments ?? [];

  return (
    <PageContainer
      title="الدفعات"
      description="جميع الدفعات المسجلة"
    >
      {paymentList.length === 0 ? (
        <EmptyState title="لا توجد دفعات مسجلة حتى الآن." />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          {paymentList.map((payment, index) => (
            <Link
              key={payment.id}
              href={`/customers/${payment.customer_id}`}
              className={`flex items-center justify-between gap-3 px-4 py-3.5 transition hover:bg-blue-50/50 ${
                index !== paymentList.length - 1
                  ? "border-b border-slate-100"
                  : ""
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <Icon icon={CreditCard} size={19} />
                </span>

                <div className="min-w-0">
                  <p className="truncate font-bold text-slate-900">
                    {customerNames.get(payment.customer_id) ??
                      "زبون غير معروف"}
                  </p>

                  <p className="mt-0.5 text-sm text-slate-500">
                    {payment.payment_method}
                  </p>

                  {payment.notes ? (
                    <p className="mt-0.5 max-w-[220px] truncate text-xs text-slate-400">
                      {payment.notes}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="shrink-0 text-left">
                <p
                  dir="ltr"
                  className="font-bold text-emerald-600"
                >
                  {formatCurrency(payment.amount)}
                </p>

                <p
                  dir="ltr"
                  className="mt-1 text-[11px] text-slate-400"
                >
                  {formatDate(payment.payment_date)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </PageContainer>
  );
}