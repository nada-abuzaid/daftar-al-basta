'use client';

import { useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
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
      <div className="mt-3 border-t border-slate-100 pt-3">
        <div className="flex items-start justify-between gap-3">
          <span className="text-sm text-slate-500">
            كلمة المرور
          </span>

          <span className="text-left text-xs text-amber-600">
            غير متاحة للعرض
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-3 border-t border-slate-100 pt-3">
      <div className="flex items-center justify-between gap-3">
        <span className="shrink-0 text-sm text-slate-500">
          كلمة المرور
        </span>

        <div className="flex min-w-0 items-center gap-2">
          <code
            dir="ltr"
            className="min-w-0 whitespace-nowrap text-sm font-semibold tracking-wide text-slate-800"
          >
            {visible && password
              ? password
              : '••••••••••••'}
          </code>

          <button
            type="button"
            onClick={handleReveal}
            disabled={loading}
            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-blue-50 px-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-100 disabled:opacity-50"
          >
            <Icon
              icon={visible ? EyeOff : Eye}
              size={14}
            />
          </button>

          {password && visible ? (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-slate-50 px-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
            >
              <Icon
                icon={copied ? Check : Copy}
                size={14}
              />

              {copied ? 'تم' : ''}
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