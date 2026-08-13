"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth";
import type { ActionResult } from "@/lib/types/database";

export async function createCustomerAccountAction(
  customerId: string,
  _previousState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const { userId, supabase } = await requireUser();

  const phone = String(formData.get("phone") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirm_password") ?? "");

  if (!phone) {
    return {
      success: false,
      fieldErrors: { phone: "أدخل رقم جوال الزبون." },
    };
  }

  if (password.length < 6) {
    return {
      success: false,
      fieldErrors: {
        password: "كلمة المرور يجب أن تكون 6 خانات على الأقل.",
      },
    };
  }

  if (password !== confirmPassword) {
    return {
      success: false,
      fieldErrors: {
        confirm_password: "كلمتا المرور غير متطابقتين.",
      },
    };
  }

  const { data: customer, error } = await supabase
    .from("customers")
    .select("id, owner_id, login_enabled, password_hash")
    .eq("id", customerId)
    .eq("owner_id", userId)
    .maybeSingle();

  if (error || !customer) {
    return {
      success: false,
      message: "الزبون غير موجود.",
    };
  }

  if (customer.login_enabled && customer.password_hash) {
    return {
      success: false,
      message: "هذا الزبون لديه حساب دخول مفعّل بالفعل.",
    };
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const { error: updateError } = await supabase
    .from("customers")
    .update({
      phone,
      password_hash: passwordHash,
      login_enabled: true,
      updated_at: new Date().toISOString(),
    })
    .eq("id", customerId)
    .eq("owner_id", userId);

  if (updateError) {
    return {
      success: false,
      message: "تعذر إنشاء حساب الزبون.",
    };
  }

  revalidatePath(`/customers/${customerId}`);

  return {
    success: true,
    message: "تم تفعيل حساب الزبون بنجاح.",
  };
}