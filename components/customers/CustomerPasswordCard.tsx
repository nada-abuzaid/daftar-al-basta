'use client';

import { useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
} from 'lucide-react';

import { getCustomerPasswordAction } from '@/lib/actions/customers';
import { Icon } from '@/components/ui/Icon';

type CustomerPasswordCardProps = {
  customerId: string;
  hasStoredPassword: boolean;
};

export function CustomerPasswordCard({
  customerId,
  hasStoredPassword,
}: CustomerPasswordCardProps) {
  const [password, setPassword] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleReveal() {
    if (password) {
      setVisible((current) => !current);
      return;
    }

    setLoading(true);
    setError(null);

    const result =
      await getCustomerPasswordAction(customerId);

    setLoading(false);

    if (!result.success) {
      setError(result.message);
      return;
    }

    setPassword(result.password);
    setVisible(true);
  }

  async function handleCopy() {
    if (!password) {
      return;
    }

    await navigator.clipboard.writeText(password);

    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 2000);
  }

  if (!hasStoredPassword) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
        <p className="text-sm font-medium text-amber-800">
          كلمة المرور القديمة غير محفوظة للعرض.
        </p>

        <p className="mt-1 text-xs leading-5 text-amber-700">
          هذا غالبًا حساب تم إنشاؤه قبل تفعيل ميزة حفظ كلمة
          المرور المشفرة.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3">
      <div className="flex items-center gap-2">
        <Icon
          icon={KeyRound}
          size={17}
          className="text-blue-600"
        />

        <p className="text-sm font-bold text-slate-900">
          كلمة المرور
        </p>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-blue-100 bg-white p-3">
        <code
          dir="ltr"
          className="min-w-0 whitespace-nowrap font-bold tracking-wide text-blue-600"
        >
          {visible && password
            ? password
            : '••••••••••••'}
        </code>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={handleReveal}
            disabled={loading}
            className="flex h-9 items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 text-xs font-bold text-blue-600 transition hover:bg-blue-100 disabled:opacity-50"
          >
            <Icon
              icon={visible ? EyeOff : Eye}
              size={16}
            />

            {loading
              ? 'جاري التحميل'
              : visible
                ? 'إخفاء'
                : 'إظهار'}
          </button>

          {password ? (
            <button
              type="button"
              onClick={handleCopy}
              className="flex h-9 items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-100"
            >
              <Icon
                icon={copied ? Check : Copy}
                size={16}
              />

              {copied ? 'تم' : 'نسخ'}
            </button>
          ) : null}
        </div>
      </div>

      {error ? (
        <p className="mt-2 text-xs font-medium text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}