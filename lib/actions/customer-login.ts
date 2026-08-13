"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";

import {
  createCustomerSession,
  deleteCustomerSession,
} from "@/lib/customer-session";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ActionResult } from "@/lib/types/database";

function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, "");
}

export async function customerLoginAction(
  _prevState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const phone = normalizePhone(String(formData.get("phone") ?? ""));
  const password = String(formData.get("password") ?? "");

  if (!phone) {
    return {
      success: false,
      fieldErrors: {
        phone: "أدخل رقم الجوال.",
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

  const customer = customers?.find(
    (item) => normalizePhone(item.phone ?? "") === phone,
  );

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