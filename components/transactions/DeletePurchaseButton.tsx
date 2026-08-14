'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';

import { deletePurchaseAction } from '@/lib/actions/purchases';
import { Icon } from '@/components/ui/Icon';

type Props = {
  purchaseId: string;
};

export function DeletePurchaseButton({ purchaseId }: Props) {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleDelete() {
    setError(null);

    startTransition(async () => {
      const result = await deletePurchaseAction(purchaseId);

      if (!result.success) {
        setError(result.message);
        return;
      }

      router.push(`/customers/${result.customerId}`);
      router.refresh();
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-100 active:scale-95"
      >
        <Icon icon={Trash2} size={14} />
        حذف
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4">
          <div
            dir="rtl"
            className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Icon icon={Trash2} size={26} />
            </div>

            <h2 className="mt-4 text-center text-lg font-bold text-slate-900">
              حذف عملية الشراء؟
            </h2>

            <p className="mt-2 text-center text-sm leading-6 text-slate-500">
              سيتم حذف العملية نهائيًا وتحديث رصيد الزبون تلقائيًا.
            </p>

            {error ? (
              <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            ) : null}

            <div className="mt-5 grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={pending}
                onClick={() => setOpen(false)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                إلغاء
              </button>

              <button
                type="button"
                disabled={pending}
                onClick={handleDelete}
                className="rounded-xl bg-red-600 px-4 py-3 font-bold text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                {pending ? 'جاري الحذف...' : 'حذف'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}