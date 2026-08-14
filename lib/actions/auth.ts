"use server";

import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { messages } from "@/lib/messages/ar";
import type { ActionResult } from "@/lib/types/database";

function normalizeLocalPhone(value: string) {
  const cleaned = value.replace(/\D/g, "");

  if (/^05[69]\d{7}$/.test(cleaned)) {
    return cleaned;
  }

  if (/^9705[69]\d{7}$/.test(cleaned)) {
    return `0${cleaned.slice(3)}`;
  }

  if (/^9725[69]\d{7}$/.test(cleaned)) {
    return `0${cleaned.slice(3)}`;
  }

  return null;
}

function phoneToInternalEmail(phone: string) {
  return `${phone}@daftar.local`;
}

export async function loginAction(
  _prevState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const identifier = String(
    formData.get("identifier") ?? "",
  ).trim();

  const password = String(
    formData.get("password") ?? "",
  );

  if (!identifier) {
    return {
      success: false,
      fieldErrors: {
        identifier:
          "أدخل البريد الإلكتروني أو رقم الجوال.",
      },
    };
  }

  if (!password) {
    return {
      success: false,
      fieldErrors: {
        password: "كلمة المرور مطلوبة.",
      },
    };
  }

  let email: string;

  if (identifier.includes("@")) {
    email = identifier.toLowerCase();
  } else {
    const phone = normalizeLocalPhone(identifier);

    if (!phone) {
      return {
        success: false,
        fieldErrors: {
          identifier:
            "أدخل رقم جوال صحيح، مثال: 0591234567.",
        },
      };
    }

    email = phoneToInternalEmail(phone);
  }

  const supabase = await createClient();

  const { error } =
    await supabase.auth.signInWithPassword({
      email,
      password,
    });

  if (error) {
    console.error("Login error:", error);

    return {
      success: false,
      message: messages.login.invalidCredentials,
    };
  }

  redirect("/dashboard");
}

export async function logoutAction() {
  const supabase = await createClient();

  await supabase.auth.signOut();

  redirect("/login");
}