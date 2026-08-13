"use client";

import { useState, useTransition } from "react";

import { archiveCustomerAction } from "@/lib/actions/customers";
import { messages } from "@/lib/messages/ar";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";

type ArchiveCustomerButtonProps = {
  customerId: string;
  customerName: string;
};

export function ArchiveCustomerButton({
  customerId,
  customerName,
}: ArchiveCustomerButtonProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleArchive() {
    startTransition(async () => {
      const result = await archiveCustomerAction(customerId);
      if (!result.success && result.message) {
        setError(result.message);
      }
    });
  }

  if (!showConfirm) {
    return (
      <Button variant="danger" fullWidth onClick={() => setShowConfirm(true)}>
        {messages.customers.archive}
      </Button>
    );
  }

  return (
    <div className="space-y-3 rounded-2xl border border-red-200 bg-red-50 p-4">
      {error ? <Alert variant="error">{error}</Alert> : null}
      <p className="text-sm text-red-800">
        {messages.customers.archiveConfirm}
      </p>
      <p className="text-sm font-semibold text-red-900">{customerName}</p>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" onClick={() => setShowConfirm(false)}>
          {messages.common.cancel}
        </Button>
        <Button variant="danger" disabled={isPending} onClick={handleArchive}>
          {isPending ? messages.customers.saving : messages.customers.archive}
        </Button>
      </div>
    </div>
  );
}
