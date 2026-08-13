import { z } from "zod";

import { messages } from "@/lib/messages/ar";

export const paymentSchema = z.object({
  customer_id: z.string().uuid(),
  amount: z.coerce.number().positive("المبلغ يجب أن يكون أكبر من صفر"),
  payment_method: z.string().trim().min(1, messages.common.required).max(50),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
  payment_date: z.string().min(1, messages.common.required),
});

export type PaymentInput = z.infer<typeof paymentSchema>;
