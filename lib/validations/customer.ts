import { z } from 'zod';

import { messages } from '@/lib/messages/ar';

export const customerSchema = z.object({
  name: z.string().trim().min(1, messages.common.required).max(200),
  phone: z
    .string()
    .trim()
    .min(1, "رقم الجوال مطلوب.")
    .refine((value) => value === '' || /^05[69]\d{7}$/.test(value), {
      message: 'أدخل رقم جوال فلسطيني صحيح، مثال: 0591234567.',
    }),
  address: z.string().trim().max(500).optional().or(z.literal('')),
  notes: z.string().trim().max(1000).optional().or(z.literal('')),
});

export type CustomerInput = z.infer<typeof customerSchema>;
