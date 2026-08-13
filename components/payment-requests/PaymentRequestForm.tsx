"use client";

import { useActionState, useRef, useState } from "react";
import { UploadCloud } from "lucide-react";

import { createPaymentRequestAction } from "@/lib/actions/payment-requests";
import type { ActionResult } from "@/lib/types/database";
import { Icon } from "@/components/ui/Icon";

const initialState: ActionResult = {
  success: false,
};

export function PaymentRequestForm() {
  const [state, formAction, pending] = useActionState(
    createPaymentRequestAction,
    initialState,
  );
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <form
      action={formAction}
      className="space-y-5"
      encType="multipart/form-data"
    >
      {/* منطقة رفع الصورة */}
      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-700">
          صورة إشعار التحويل
        </label>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-blue-300 bg-blue-50/50 px-4 py-8 text-center transition hover:border-blue-400 hover:bg-blue-50"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-600">
            <Icon icon={UploadCloud} size={24} />
          </span>
          <span className="text-sm font-semibold text-blue-700">
            {fileName ?? "اضغط لرفع صورة التحويل"}
          </span>
          <span className="text-xs text-slate-500">
            JPG أو PNG أو WEBP — بحد أقصى 5 ميجابايت
          </span>
        </button>

        <input
          ref={fileInputRef}
          name="receipt"
          type="file"
          required
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            setFileName(file ? file.name : null);
          }}
        />

        {state.fieldErrors?.receipt && (
          <p className="mt-1 text-sm text-red-600">
            {state.fieldErrors.receipt}
          </p>
        )}
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-700">
          قيمة الدفعة
        </label>

        <input
          name="amount"
          type="number"
          step="0.01"
          min="0"
          required
          placeholder="0.00"
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        {state.fieldErrors?.amount && (
          <p className="mt-1 text-sm text-red-600">
            {state.fieldErrors.amount}
          </p>
        )}
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-700">
          طريقة التحويل
        </label>

        <select
          name="transfer_method"
          required
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          defaultValue=""
        >
          <option value="" disabled>
            اختر الطريقة
          </option>

          <option value="بنك فلسطين">بنك فلسطين</option>
          <option value="بنك الإنتاج">بنك الإنتاج</option>
          <option value="Jawwal Pay">Jawwal Pay</option>
          <option value="PalPay">PalPay</option>
          <option value="كاش">كاش</option>
        </select>

        {state.fieldErrors?.transfer_method && (
          <p className="mt-1 text-sm text-red-600">
            {state.fieldErrors.transfer_method}
          </p>
        )}
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-700">
          ملاحظات
        </label>

        <textarea
          name="customer_notes"
          rows={3}
          placeholder="ملاحظات اختيارية"
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      {state.message && (
        <div
          className={`rounded-xl p-3 text-sm ${
            state.success
              ? "bg-emerald-50 text-emerald-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {state.message}
        </div>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-blue-600 px-4 py-3.5 font-bold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.98] disabled:opacity-50"
      >
        {pending ? "جاري الإرسال..." : "إرسال طلب الدفعة"}
      </button>
    </form>
  );
}