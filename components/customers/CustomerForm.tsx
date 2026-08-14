'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { Check, Copy } from 'lucide-react';

import {
  createCustomerAction,
  updateCustomerAction,
} from '@/lib/actions/customers';

import type { Customer } from '@/lib/types/database';
import { messages } from '@/lib/messages/ar';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Icon } from '@/components/ui/Icon';

type CustomerFormProps = {
  mode: 'create' | 'edit';
  customer?: Customer;
};

function getInitialPhoneData(phone?: string | null): {
  prefix: '970' | '972';
  number: string;
} {
  if (!phone) {
    return {
      prefix: '970',
      number: '',
    };
  }

  const cleaned = phone.replace(/\D/g, '');

  if (cleaned.startsWith('970')) {
    return {
      prefix: '970',
      number: cleaned.slice(3),
    };
  }

  if (cleaned.startsWith('972')) {
    return {
      prefix: '972',
      number: cleaned.slice(3),
    };
  }

  // دعم الأرقام القديمة مثل 0591234567
  if (cleaned.startsWith('0')) {
    return {
      prefix: '970',
      number: cleaned.slice(1),
    };
  }

  return {
    prefix: '970',
    number: cleaned,
  };
}

export function CustomerForm({
  mode,
  customer,
}: CustomerFormProps) {
  const initialPhone = getInitialPhoneData(customer?.phone);

  const [copied, setCopied] = useState(false);

  const [name, setName] = useState(customer?.name ?? '');
  const [phonePrefix, setPhonePrefix] = useState<'970' | '972'>(
    initialPhone.prefix,
  );
  const [phone, setPhone] = useState(initialPhone.number);
  const [address, setAddress] = useState(customer?.address ?? '');
  const [notes, setNotes] = useState(customer?.notes ?? '');

  const action =
    mode === 'create'
      ? createCustomerAction
      : updateCustomerAction.bind(null, customer!.id);

  const [state, formAction, pending] = useActionState(
    action,
    null,
  );

  async function copyPassword() {
    if (!state?.generatedPassword) {
      return;
    }

    await navigator.clipboard.writeText(
      state.generatedPassword,
    );

    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 2000);
  }

  if (
    mode === 'create' &&
    state?.success &&
    state.customerId &&
    state.generatedPassword
  ) {
    return (
      <div className="space-y-5">
        <Alert variant="success">
          تم إنشاء الزبون وتفعيل حسابه بنجاح.
        </Alert>

        <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-5">
          <h2 className="text-base font-bold text-slate-900">
            بيانات دخول الزبون
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            احفظ أو أرسل كلمة المرور للزبون الآن.
          </p>

          <div className="mt-4 rounded-xl border border-blue-100 bg-white p-4">
            <p className="text-xs font-medium text-slate-500">
              كلمة المرور
            </p>

            <div className="mt-2 flex items-start justify-between gap-3">
              <code
                dir="ltr"
                className="min-w-0 whitespace-nowrap text-[17px] font-bold tracking-wide text-blue-600 sm:text-lg"
              >
                {state.generatedPassword}
              </code>

              <button
                type="button"
                onClick={copyPassword}
                className="-mt-1 flex h-9 shrink-0 items-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-100"
              >
                <Icon
                  icon={copied ? Check : Copy}
                  size={16}
                />

                {copied ? 'تم النسخ' : 'نسخ'}
              </button>
            </div>
          </div>

          <p className="mt-3 text-xs leading-5 text-slate-500">
            يمكن عرض كلمة المرور لاحقًا من صفحة الزبون.
          </p>
        </div>

        <Link
          href={`/customers/${state.customerId}`}
          className="flex w-full items-center justify-center rounded-xl bg-blue-600 px-4 py-3 font-bold text-white transition hover:bg-blue-700"
        >
          فتح حساب الزبون
        </Link>

        <Link
          href="/customers/new"
          className="flex w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          إضافة زبون آخر
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      {state?.message && !state.success ? (
        <Alert variant="error">
          {state.message}
        </Alert>
      ) : null}

      <Input
        name="name"
        label={messages.customers.name}
        value={name}
        onChange={(event) => setName(event.target.value)}
        required
        error={state?.fieldErrors?.name}
      />

      {/* رقم الجوال */}
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-slate-700">
          {messages.customers.phone}
        </label>

        <div
          dir="ltr"
          className={`flex overflow-hidden rounded-xl border bg-white transition focus-within:ring-2 focus-within:ring-blue-100 ${
            state?.fieldErrors?.phone ||
            state?.fieldErrors?.phone_prefix
              ? 'border-red-400'
              : 'border-slate-200 focus-within:border-blue-500'
          }`}
        >
          <select
            name="phone_prefix"
            value={phonePrefix}
            onChange={(event) =>
              setPhonePrefix(
                event.target.value as '970' | '972',
              )
            }
            className="border-r border-slate-200 bg-slate-50 px-3 py-3 text-sm font-semibold text-slate-700 outline-none"
          >
            <option value="970">+970</option>
            <option value="972">+972</option>
          </select>

          <input
            name="phone"
            type="tel"
            inputMode="numeric"
            value={phone}
            onChange={(event) => {
              const value = event.target.value.replace(
                /\D/g,
                '',
              );

              setPhone(value.slice(0, 9));
            }}
            placeholder="591234567"
            maxLength={9}
            required
            className="min-w-0 flex-1 px-3 py-3 text-left text-base text-slate-900 outline-none"
          />
        </div>

        {state?.fieldErrors?.phone ? (
          <p className="mt-1.5 text-sm text-red-600">
            {state.fieldErrors.phone}
          </p>
        ) : state?.fieldErrors?.phone_prefix ? (
          <p className="mt-1.5 text-sm text-red-600">
            {state.fieldErrors.phone_prefix}
          </p>
        ) : (
          <p className="mt-1.5 text-xs text-slate-400">
            أدخل الرقم بدون الصفر الأول، مثال: 591234567
          </p>
        )}
      </div>

      <Input
        name="address"
        label={messages.customers.address}
        value={address}
        onChange={(event) =>
          setAddress(event.target.value)
        }
        error={state?.fieldErrors?.address}
      />

      <Textarea
        name="notes"
        label={messages.customers.notes}
        value={notes}
        onChange={(event) =>
          setNotes(event.target.value)
        }
        error={state?.fieldErrors?.notes}
      />

      {mode === 'create' ? (
        <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3">
          <p className="text-sm font-semibold text-slate-800">
            حساب دخول الزبون
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            سيتم إنشاء حساب للزبون تلقائيًا وتوليد كلمة مرور آمنة عند الحفظ.
          </p>
        </div>
      ) : null}

      <Button
        type="submit"
        fullWidth
        disabled={pending}
      >
        {pending
          ? messages.customers.saving
          : messages.customers.save}
      </Button>
    </form>
  );
}