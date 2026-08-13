import { PaymentRequestForm } from "@/components/payment-requests/PaymentRequestForm";
import { Card } from "@/components/ui/Card";

export default function CustomerPaymentRequestPage() {
  return (
    <div className="mx-auto max-w-3xl p-4">
      <h1 className="mb-1 text-xl font-bold text-slate-900">
        إرسال طلب دفعة
      </h1>

      <p className="mb-4 text-sm text-slate-500">
        ارفع صورة إشعار التحويل وسيقوم صاحب البسطة بمراجعته وتسجيل الدفعة.
      </p>

      <Card>
        <PaymentRequestForm />
      </Card>
    </div>
  );
}