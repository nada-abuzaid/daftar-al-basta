import { z } from "zod";

import { messages } from "@/lib/messages/ar";

export const purchaseSchema = z.object({
  customer_id: z.string().uuid(),
  item_name: z.string().trim().min(1, messages.common.required).max(200),
  quantity: z.coerce.number().positive("الكمية يجب أن تكون أكبر من صفر"),
  unit: z.string().trim().min(1, messages.common.required).max(50),
  total_amount: z.coerce.number().positive("المبلغ يجب أن يكون أكبر من صفر"),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
  purchase_date: z.string().min(1, messages.common.required),
});

export type PurchaseInput = z.infer<typeof purchaseSchema>;
