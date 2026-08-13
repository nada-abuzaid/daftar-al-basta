import { formatCurrency, formatDate } from "@/lib/utils/format";

type StatementInput = {
  customerName: string;
  shopName?: string | null;
  totalPurchases: number;
  totalPayments: number;
  remainingBalance: number;
  recentPurchases?: Array<{ item_name: string; total_amount: number; purchase_date: string | null }>;
  recentPayments?: Array<{ amount: number; payment_date: string | null }>;
};

export function buildWhatsAppStatement(input: StatementInput): string {
  const shopLine = input.shopName ? `من ${input.shopName}` : "من دفتر البسطة";

  const lines = [
    `مرحباً ${input.customerName}،`,
    "",
    `كشف حسابك ${shopLine}:`,
    "",
    `• إجمالي المشتريات: ${formatCurrency(input.totalPurchases)}`,
    `• إجمالي الدفعات: ${formatCurrency(input.totalPayments)}`,
    `• الرصيد المتبقي: ${formatCurrency(input.remainingBalance)}`,
  ];

  if (input.recentPurchases && input.recentPurchases.length > 0) {
    lines.push("", "آخر المشتريات:");
    input.recentPurchases.slice(0, 3).forEach((purchase) => {
      lines.push(
        `- ${purchase.item_name}: ${formatCurrency(purchase.total_amount)} (${formatDate(purchase.purchase_date)})`,
      );
    });
  }

  if (input.recentPayments && input.recentPayments.length > 0) {
    lines.push("", "آخر الدفعات:");
    input.recentPayments.slice(0, 3).forEach((payment) => {
      lines.push(
        `- ${formatCurrency(payment.amount)} (${formatDate(payment.payment_date)})`,
      );
    });
  }

  lines.push("", "شكراً لتعاملك معنا.");

  return lines.join("\n");
}
