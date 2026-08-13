"use client";

import { useActionState } from "react";

import { createCustomerAccountAction } from "@/lib/actions/customer-auth";
import type { ActionResult } from "@/lib/types/database";

type CustomerAccountFormProps = {
  customerId: string;
  defaultPhone?: string | null;
};

const initialState: ActionResult = {
  success: false,
};

export function CustomerAccountForm({
  customerId,
  defaultPhone,
}: CustomerAccountFormProps) {
  const action = createCustomerAccountAction.bind(null, customerId);

  const [state, formAction, pending] = useActionState(
    action,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label
          htmlFor="phone"
          className="mb-2 block text-sm font-semibold text-slate-800"
        >
          رقم جوال الزبون
        </label>

        <input
          id="phone"
          name="phone"
          type="tel"
          required
          defaultValue={defaultPhone ?? ""}
          placeholder="0591234567"
          dir="ltr"
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-left text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        {state.fieldErrors?.phone ? (
          <p className="mt-1 text-sm text-red-600">
            {state.fieldErrors.phone}
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="password"
          className="mb-2 block text-sm font-semibold text-slate-800"
        >
          كلمة المرور
        </label>

        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={6}
          placeholder="اكتب كلمة المرور"
          dir="ltr"
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-left text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        {state.fieldErrors?.password ? (
          <p className="mt-1 text-sm text-red-600">
            {state.fieldErrors.password}
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="confirm_password"
          className="mb-2 block text-sm font-semibold text-slate-800"
        >
          تأكيد كلمة المرور
        </label>

        <input
          id="confirm_password"
          name="confirm_password"
          type="password"
          required
          minLength={6}
          placeholder="أعد كتابة كلمة المرور"
          dir="ltr"
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-left text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        {state.fieldErrors?.confirm_password ? (
          <p className="mt-1 text-sm text-red-600">
            {state.fieldErrors.confirm_password}
          </p>
        ) : null}
      </div>

      {state.message ? (
        <p
          className={`rounded-xl p-3 text-sm ${
            state.success
              ? "bg-emerald-50 text-emerald-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-blue-600 px-4 py-3 font-bold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.98] disabled:opacity-60"
      >
        {pending ? "جاري التفعيل..." : "تفعيل حساب الزبون"}
      </button>
    </form>
  );
}