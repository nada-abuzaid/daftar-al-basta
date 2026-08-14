import { z } from 'zod';

import { messages } from '@/lib/messages/ar';

export const customerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, messages.common.required)
    .max(200),

  phone_prefix: z.enum(['970', '972'], {
    message: 'اختر مقدمة رقم صحيحة.',
  }),

  phone: z
    .string()
    .trim()
    .min(1, 'رقم الجوال مطلوب.')
    .refine((value) => /^5[69]\d{7}$/.test(value), {
      message: 'أدخل رقم جوال صحيح، مثال: 591234567.',
    }),

  address: z
    .string()
    .trim()
    .max(500)
    .optional()
    .or(z.literal('')),

  notes: z
    .string()
    .trim()
    .max(1000)
    .optional()
    .or(z.literal('')),
});

export type CustomerInput = z.infer<typeof customerSchema>;