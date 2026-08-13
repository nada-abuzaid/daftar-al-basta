'use client';

import { useActionState, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Upload } from 'lucide-react';

import { createPaymentRequestAction } from '@/lib/actions/payment-requests';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Icon } from '@/components/ui/Icon';

export function PaymentRequestForm() {
  const router = useRouter();

  const [receiptName, setReceiptName] = useState('');

  const [state, formAction, pending] = useActionState(
    createPaymentRequestAction,
    null,
  );

  if (state?.success) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4">
        <div
          dir="rtl"
          className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <Icon icon={CheckCircle2} size={34} />
          </div>

          <h2 className="mt-4 text-xl font-bold text-slate-900">
            تم إرسال طلب الدفعة
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            تم استلام طلبك بنجاح، وهو الآن قيد المراجعة من صاحب البسطة.
          </p>

          <button
            type="button"
            onClick={() => router.push('/my-account')}
            className="mt-6 w-full rounded-xl bg-blue-600 px-4 py-3 font-bold text-white transition hover:bg-blue-700"
          >
            موافق
          </button>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      {state?.message && !state.success ? (
        <Alert variant="error">{state.message}</Alert>
      ) : null}

      <Input
        name="amount"
        label="قيمة الدفعة"
        type="number"
        step="0.01"
        min="0.01"
        placeholder="أدخل قيمة الدفعة"
        required
        error={state?.fieldErrors?.amount}
      />

      <Select
        name="transfer_method"
        label="طريقة التحويل"
        required
        error={state?.fieldErrors?.transfer_method}
        defaultValue=""
        options={[
          {
            value: '',
            label: 'اختر طريقة التحويل',
          },
          {
            value: 'Jawwal Pay',
            label: 'Jawwal Pay',
          },
          {
            value: 'PalPay',
            label: 'PalPay',
          },
          {
            value: 'تحويل بنكي',
            label: 'تحويل بنكي',
          },
          {
            value: 'بنك الإنتاج',
            label: 'بنك الإنتاج',
          },
          {
            value: 'أخرى',
            label: 'أخرى',
          },
        ]}
      />

      <Textarea
        name="customer_notes"
        label="ملاحظات"
        placeholder="اكتب أي ملاحظات إضافية هنا"
        error={state?.fieldErrors?.customer_notes}
      />

      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-800">
          صورة إشعار التحويل
        </label>

        <label
          className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-8 text-center transition ${
            receiptName
              ? 'border-emerald-300 bg-emerald-50/50'
              : 'border-blue-300 bg-blue-50/50 hover:border-blue-400 hover:bg-blue-50'
          }`}
        >
          <span
            className={`flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-sm ${
              receiptName ? 'text-emerald-600' : 'text-blue-600'
            }`}
          >
            <Icon icon={receiptName ? CheckCircle2 : Upload} size={24} />
          </span>

          {receiptName ? (
            <>
              <span className="mt-3 text-sm font-bold text-emerald-700">
                تم اختيار الصورة بنجاح
              </span>

              <span
                dir="ltr"
                className="mt-1 max-w-full truncate text-xs text-slate-500"
              >
                {receiptName}
              </span>

              <span className="mt-2 text-xs font-medium text-blue-600">
                اضغط لتغيير الصورة
              </span>
            </>
          ) : (
            <>
              <span className="mt-3 text-sm font-bold text-slate-800">
                اضغط لاختيار صورة إشعار التحويل
              </span>

              <span className="mt-1 text-xs text-slate-500">
                JPG أو PNG أو WEBP — بحد أقصى 5MB
              </span>
            </>
          )}

          <input
            name="receipt"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            required
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];

              if (!file) {
                setReceiptName('');
                return;
              }

              setReceiptName(file.name);
            }}
          />
        </label>

        {state?.fieldErrors?.receipt ? (
          <p className="mt-1.5 text-sm text-red-600">
            {state.fieldErrors.receipt}
          </p>
        ) : null}
      </div>
      <Button type="submit" fullWidth disabled={pending}>
        {pending ? 'جاري إرسال الطلب...' : 'إرسال طلب الدفعة'}
      </Button>
    </form>
  );
}
