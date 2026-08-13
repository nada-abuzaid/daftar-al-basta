import { z } from "zod";

import { messages } from "@/lib/messages/ar";

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, messages.common.required)
    .email("أدخل بريداً إلكترونياً صالحاً"),
  password: z.string().min(1, messages.common.required),
});

export type LoginInput = z.infer<typeof loginSchema>;
