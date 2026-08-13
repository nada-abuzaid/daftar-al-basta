"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getActiveCustomerForOwner, logActivity } from "@/lib/actions/helpers";
import { requireUser } from "@/lib/auth";
import { messages } from "@/lib/messages/ar";
import type { ActionResult } from "@/lib/types/database";
import { toIsoFromDateInput } from "@/lib/utils/format";
import { paymentSchema } from "@/lib/validations/payment";

function mapPaymentFieldErrors(
  issues: { path: PropertyKey[]; message: string }[],
) {
  const fieldErrors: Record<string, string> = {};
  issues.forEach((issue) => {
    const key = issue.path[0];
    if (typeof key === "string") {
      fieldErrors[key] = issue.message;
    }
  });
  return fieldErrors;
}

export async function createPaymentAction(
  customerId: string,
  _prevState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = paymentSchema.safeParse({
    customer_id: customerId,
    amount: formData.get("amount"),
    payment_method: formData.get("payment_method"),
    notes: formData.get("notes"),
    payment_date: formData.get("payment_date"),
  });

  if (!parsed.success) {
    return { success: false, fieldErrors: mapPaymentFieldErrors(parsed.error.issues) };
  }

  const { userId, supabase } = await requireUser();
  const customer = await getActiveCustomerForOwner(supabase, customerId, userId);

  if (!customer) {
    return { success: false, message: messages.payment.inactiveCustomer };
  }

  const notes = parsed.data.notes?.trim() ? parsed.data.notes.trim() : null;

  const { error } = await supabase.from("payments").insert({
    owner_id: userId,
    customer_id: customerId,
    amount: parsed.data.amount,
    payment_method: parsed.data.payment_method,
    notes,
    payment_date: toIsoFromDateInput(parsed.data.payment_date),
  });

  if (error) {
    return { success: false, message: messages.payment.error };
  }

  await logActivity(supabase, {
    ownerId: userId,
    customerId,
    actionType: "payment_created",
    description: `تمت إضافة دفعة للزبون ${customer.name}`,
  });

  revalidatePath(`/customers/${customerId}`);
  revalidatePath("/dashboard");
  redirect(`/customers/${customerId}`);
}
