'use client';

import { useActionState } from 'react';
import { formatDisplayPhone } from '@/lib/utils/phone';
import { createPurchaseAction } from '@/lib/actions/purchases';
import type { ActionResult } from '@/lib/types/database';

type CustomerOption = {
  id: string;
  name: string;
  phone: string | null;
};

type PurchaseFormProps = {
  customers: CustomerOption[];
  defaultCustomerId?: string;
};

const initialState: ActionResult = {
  success: false,
};

export function PurchaseForm({
  customers,
  defaultCustomerId,
}: PurchaseFormProps) {
  const [state, formAction, pending] = useActionState(
    createPurchaseAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label
          htmlFor="customer_id"
          className="mb-2 block text-sm font-semibold text-slate-800"
        >
          الزبون
        </label>

        <select
          id="customer_id"
          name="customer_id"
          required
          defaultValue={defaultCustomerId ?? ''}
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >
          <option value="" disabled>
            اختر الزبون
          </option>

          {customers.map((customer) => (
            <option key={customer.id} value={customer.id}>
              {customer.name}
              {customer.phone ? ` — ${formatDisplayPhone(customer.phone)}` : ''}
            </option>
          ))}
        </select>

        {state.fieldErrors?.customer_id ? (
          <p className="mt-1 text-sm text-red-600">
            {state.fieldErrors.customer_id}
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="item_name"
          className="mb-2 block text-sm font-semibold text-slate-800"
        >
          اسم البضاعة
        </label>

        <input
          id="item_name"
          name="item_name"
          required
          placeholder="مثال: فلفل أسود"
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        {state.fieldErrors?.item_name ? (
          <p className="mt-1 text-sm text-red-600">
            {state.fieldErrors.item_name}
          </p>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="quantity"
            className="mb-2 block text-sm font-semibold text-slate-800"
          >
            الكمية
          </label>

          <input
            id="quantity"
            name="quantity"
            type="number"
            min="0.01"
            step="0.01"
            defaultValue="1"
            required
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label
            htmlFor="unit"
            className="mb-2 block text-sm font-semibold text-slate-800"
          >
            الوحدة
          </label>

          <select
            id="unit"
            name="unit"
            defaultValue="قطعة"
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="قطعة">قطعة</option>
            <option value="كيلو">كيلو</option>
            <option value="نصف كيلو">نصف كيلو</option>
            <option value="ربع كيلو">ربع كيلو</option>
            <option value="كيس">كيس</option>
            <option value="علبة">علبة</option>
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="total_amount"
          className="mb-2 block text-sm font-semibold text-slate-800"
        >
          المبلغ الإجمالي
        </label>

        <div className="relative">
          <input
            id="total_amount"
            name="total_amount"
            type="number"
            min="0.01"
            step="0.01"
            required
            className="w-full rounded-xl border border-slate-200 px-4 py-3 pl-12 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
            ₪
          </span>
        </div>

        {state.fieldErrors?.total_amount ? (
          <p className="mt-1 text-sm text-red-600">
            {state.fieldErrors.total_amount}
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="purchase_date"
          className="mb-2 block text-sm font-semibold text-slate-800"
        >
          تاريخ الشراء
        </label>

        <input
          id="purchase_date"
          name="purchase_date"
          type="date"
          defaultValue={new Date().toISOString().slice(0, 10)}
          required
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      <div>
        <label
          htmlFor="notes"
          className="mb-2 block text-sm font-semibold text-slate-800"
        >
          ملاحظات
        </label>

        <textarea
          id="notes"
          name="notes"
          rows={3}
          placeholder="ملاحظات اختيارية"
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      {state.message ? (
        <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-blue-600 px-4 py-3.5 font-bold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.98] disabled:opacity-60"
      >
        {pending ? 'جاري الحفظ...' : 'حفظ المشترى'}
      </button>
    </form>
  );
}
