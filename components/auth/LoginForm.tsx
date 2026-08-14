'use client';

import { useActionState } from 'react';

import { loginAction } from '@/lib/actions/auth';
import { messages } from '@/lib/messages/ar';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, null);

  return (
    <form action={formAction} className="space-y-4">
      {state?.message ? (
        <Alert variant="error">
          {state.message}
        </Alert>
      ) : null}

      <Input
        name="identifier"
        type="text"
        label="البريد الإلكتروني أو رقم الجوال"
        placeholder="example@email.com أو 0591234567"
        autoComplete="username"
        dir="ltr"
        required
        error={state?.fieldErrors?.identifier}
      />

      <Input
        name="password"
        type="password"
        label={messages.login.password}
        autoComplete="current-password"
        required
        error={state?.fieldErrors?.password}
      />

      <Button type="submit" fullWidth disabled={pending}>
        {pending
          ? messages.login.loading
          : messages.login.submit}
      </Button>
    </form>
  );
}