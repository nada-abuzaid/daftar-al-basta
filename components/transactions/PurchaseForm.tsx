'use client';

import { useActionState } from 'react';

import { formatDisplayPhone } from '@/lib/utils/phone';
import {
  createPurchaseAction,
  updatePurchaseAction,
} from '@/lib/actions/purchases';

import type {
  ActionResult,
  Purchase,
} from '@/lib/types/database';

type CustomerOption = {
  id: string;
  name: string;
  phone: string | null;
};

type PurchaseFormProps = {
  customers: CustomerOption[];
  defaultCustomerId?: string;
  mode?: 'create' | 'edit';
  purchase?: Purchase;
};

const initialState: ActionResult = {
  success: false,
};

export function PurchaseForm({
  customers,
  defaultCustomerId,
  mode = 'create',
  purchase,
}: PurchaseFormProps) {
  const action =
    mode === 'edit' && purchase
      ? updatePurchaseAction.bind(null, purchase.id)
      : createPurchaseAction;

  const [state, formAction, pending] =
    useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-800">
          الزبون
        </label>

        <select
          name="customer_id"
          required
          defaultValue={
            purchase?.customer_id ??
            defaultCustomerId ??
            ''
          }
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
        >
          <option value="" disabled>
            اختر الزبون
          </option>

          {customers.map((customer) => (
            <option key={customer.id} value={customer.id}>
              {customer.name}
              {customer.phone
                ? ` — ${formatDisplayPhone(customer.phone)}`
                : ''}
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
        <label className="mb-2 block text-sm font-semibold text-slate-800">
          اسم البضاعة
        </label>

        <input
          name="item_name"
          required
          defaultValue={purchase?.item_name ?? ''}
          placeholder="مثال: فلفل أسود"
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
        />

        {state.fieldErrors?.item_name ? (
          <p className="mt-1 text-sm text-red-600">
            {state.fieldErrors.item_name}
          </p>
        ) : null}
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-800">
          المبلغ الإجمالي
        </label>

        <div className="relative">
          <input
            name="total_amount"
            type="number"
            min="0.01"
            step="0.01"
            required
            defaultValue={purchase?.total_amount ?? ''}
            className="w-full rounded-xl border border-slate-200 px-4 py-3 pl-12 text-sm outline-none focus:border-blue-500"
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
        <label className="mb-2 block text-sm font-semibold text-slate-800">
          تاريخ الشراء
        </label>

        <input
          name="purchase_date"
          type="date"
          required
          defaultValue={
            purchase?.purchase_date
              ? purchase.purchase_date.slice(0, 10)
              : new Date().toISOString().slice(0, 10)
          }
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
        />

        {state.fieldErrors?.purchase_date ? (
          <p className="mt-1 text-sm text-red-600">
            {state.fieldErrors.purchase_date}
          </p>
        ) : null}
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-800">
          ملاحظات
        </label>

        <textarea
          name="notes"
          rows={3}
          defaultValue={purchase?.notes ?? ''}
          placeholder="ملاحظات اختيارية"
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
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
        className="w-full rounded-xl bg-blue-600 px-4 py-3.5 font-bold text-white disabled:opacity-60"
      >
        {pending
          ? 'جاري الحفظ...'
          : mode === 'edit'
            ? 'حفظ التعديلات'
            : 'حفظ'}
      </button>
    </form>
  );
}