"use client";

import { useActionState } from "react";

import { customerLoginAction } from "@/lib/actions/customer-login";
import type { ActionResult } from "@/lib/types/database";

const initialState: ActionResult = {
  success: false,
};

export function CustomerLoginForm() {
  const [state, formAction, pending] = useActionState(
    customerLoginAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <label
          htmlFor="phone"
          className="mb-2 block text-sm font-semibold text-slate-700"
        >
          رقم الجوال
        </label>

        <input
          id="phone"
          name="phone"
          type="tel"
          placeholder="0591234567"
          dir="ltr"
          required
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-left text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        {state.fieldErrors?.phone && (
          <p className="mt-1 text-sm text-red-600">
            {state.fieldErrors.phone}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="password"
          className="mb-2 block text-sm font-semibold text-slate-700"
        >
          كلمة المرور
        </label>

        <input
          id="password"
          name="password"
          type="password"
          required
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        {state.fieldErrors?.password && (
          <p className="mt-1 text-sm text-red-600">
            {state.fieldErrors.password}
          </p>
        )}
      </div>

      {state.message && (
        <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {state.message}
        </div>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-blue-600 px-4 py-3 font-bold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.98] disabled:opacity-50"
      >
        {pending ? "جاري الدخول..." : "دخول"}
      </button>
    </form>
  );
}