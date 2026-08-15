"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";

import {
  createCustomerSession,
  deleteCustomerSession,
} from "@/lib/customer-session";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ActionResult } from "@/lib/types/database";

function normalizePhone(phone: string): string | null {
  const cleaned = phone.replace(/\D/g, "");

  // 059xxxxxxx أو 056xxxxxxx
  if (/^05[69]\d{7}$/.test(cleaned)) {
    return `970${cleaned.slice(1)}`;
  }

  // 97059... أو 97056...
  if (/^9705[69]\d{7}$/.test(cleaned)) {
    return cleaned;
  }

  // 97259... أو 97256...
  if (/^9725[69]\d{7}$/.test(cleaned)) {
    return cleaned;
  }

  return null;
}

export async function customerLoginAction(
  _prevState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const rawPhone = String(formData.get("phone") ?? "");
  const password = String(formData.get("password") ?? "");

  const phone = normalizePhone(rawPhone);

  if (!phone) {
    return {
      success: false,
      fieldErrors: {
        phone: "أدخل رقم جوال صحيح، مثال: 0591234567.",
      },
    };
  }

  if (!password) {
    return {
      success: false,
      fieldErrors: {
        password: "أدخل كلمة المرور.",
      },
    };
  }

  const admin = createAdminClient();

  const { data: customers, error } = await admin
    .from("customers")
    .select(
      "id, owner_id, phone, password_hash, login_enabled, is_active",
    )
    .eq("login_enabled", true)
    .eq("is_active", true);

  if (error) {
    return {
      success: false,
      message: "تعذر تسجيل الدخول حاليًا.",
    };
  }

  const customer = customers?.find((item) => {
    const storedPhone = normalizePhone(item.phone ?? "");
    return storedPhone === phone;
  });

  if (!customer || !customer.password_hash) {
    return {
      success: false,
      message: "رقم الجوال أو كلمة المرور غير صحيحة.",
    };
  }

  const passwordMatches = await bcrypt.compare(
    password,
    customer.password_hash,
  );

  if (!passwordMatches) {
    return {
      success: false,
      message: "رقم الجوال أو كلمة المرور غير صحيحة.",
    };
  }

  await createCustomerSession({
    customerId: customer.id,
    ownerId: customer.owner_id,
  });

  redirect("/my-account");
}

export async function customerLogoutAction() {
  await deleteCustomerSession();
  redirect("/customer-login");
}