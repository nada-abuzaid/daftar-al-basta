"use client";

import { useActionState } from "react";

import { createPaymentAction } from "@/lib/actions/payments";
import { messages } from "@/lib/messages/ar";
import { toDateInputValue } from "@/lib/utils/format";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";

type PaymentFormProps = {
  customerId: string;
};

const paymentMethods = [
  { value: messages.payment.methods.cash, label: messages.payment.methods.cash },
  {
    value: messages.payment.methods.transfer,
    label: messages.payment.methods.transfer,
  },
  { value: messages.payment.methods.check, label: messages.payment.methods.check },
];

export function PaymentForm({ customerId }: PaymentFormProps) {
  const [state, formAction, pending] = useActionState(
    createPaymentAction.bind(null, customerId),
    null,
  );

  return (
    <form action={formAction} className="space-y-4">
      {state?.message ? <Alert variant="error">{state.message}</Alert> : null}

      <Input
        name="amount"
        type="number"
        step="0.01"
        min="0.01"
        label={messages.payment.amount}
        required
        dir="ltr"
        className="text-left"
        error={state?.fieldErrors?.amount}
      />

      <Select
        name="payment_method"
        label={messages.payment.method}
        options={paymentMethods}
        defaultValue={messages.payment.methods.cash}
        error={state?.fieldErrors?.payment_method}
      />

      <Input
        name="payment_date"
        type="date"
        label={messages.payment.date}
        defaultValue={toDateInputValue()}
        required
        dir="ltr"
        className="text-left"
        error={state?.fieldErrors?.payment_date}
      />

      <Textarea
        name="notes"
        label={messages.payment.notes}
        error={state?.fieldErrors?.notes}
      />

      <Button type="submit" fullWidth disabled={pending}>
        {pending ? messages.customers.saving : messages.payment.submit}
      </Button>
    </form>
  );
}
