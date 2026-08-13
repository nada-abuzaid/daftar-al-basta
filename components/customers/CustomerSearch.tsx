"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

import { messages } from "@/lib/messages/ar";
import { Input } from "@/components/ui/Input";

export function CustomerSearch() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const currentQuery = searchParams.get("q") ?? "";

  return (
    <Input
      name="q"
      label="بحث"
      defaultValue={currentQuery}
      placeholder={messages.customers.searchPlaceholder}
      onChange={(event) => {
        const value = event.target.value;
        startTransition(() => {
          const params = new URLSearchParams(searchParams.toString());
          if (value.trim()) {
            params.set("q", value);
          } else {
            params.delete("q");
          }
          router.replace(`/customers?${params.toString()}`);
        });
      }}
      disabled={isPending}
    />
  );
}
