'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import {
  getActiveCustomerForOwner,
  logActivity,
} from '@/lib/actions/helpers';
import { requireUser } from '@/lib/auth';
import { messages } from '@/lib/messages/ar';
import type { ActionResult } from '@/lib/types/database';
import { toIsoFromDateInput } from '@/lib/utils/format';
import { purchaseSchema } from '@/lib/validations/purchase';

function mapPurchaseFieldErrors(
  issues: { path: PropertyKey[]; message: string }[],
) {
  const fieldErrors: Record<string, string> = {};

  issues.forEach((issue) => {
    const key = issue.path[0];

    if (typeof key === 'string') {
      fieldErrors[key] = issue.message;
    }
  });

  return fieldErrors;
}

/* =========================
   إضافة عملية شراء
========================= */

export async function createPurchaseAction(
  _prevState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const customerId = String(
    formData.get('customer_id') ?? '',
  );

  const parsed = purchaseSchema.safeParse({
    customer_id: customerId,
    item_name: formData.get('item_name'),
    total_amount: formData.get('total_amount'),
    notes: formData.get('notes'),
    purchase_date: formData.get('purchase_date'),
  });

  if (!parsed.success) {
    return {
      success: false,
      fieldErrors: mapPurchaseFieldErrors(
        parsed.error.issues,
      ),
    };
  }

  const { userId, supabase } = await requireUser();

  const customer =
    await getActiveCustomerForOwner(
      supabase,
      customerId,
      userId,
    );

  if (!customer) {
    return {
      success: false,
      message: messages.purchase.inactiveCustomer,
    };
  }

  const notes = parsed.data.notes?.trim()
    ? parsed.data.notes.trim()
    : null;

  const { error } = await supabase
    .from('purchases')
    .insert({
      owner_id: userId,
      customer_id: customerId,
      item_name: parsed.data.item_name,
      total_amount: parsed.data.total_amount,
      notes,
      purchase_date: toIsoFromDateInput(
        parsed.data.purchase_date,
      ),
    });

  if (error) {
    console.error('Failed to create purchase:', error);

    return {
      success: false,
      message: messages.purchase.error,
    };
  }

  await logActivity(supabase, {
    ownerId: userId,
    customerId,
    actionType: 'purchase_created',
    description: `تمت إضافة عملية شراء "${parsed.data.item_name}" للزبون ${customer.name}`,
  });

  revalidatePath(`/customers/${customerId}`);
  revalidatePath('/dashboard');

  redirect(`/customers/${customerId}`);
}

/* =========================
   تعديل عملية شراء
========================= */

export async function updatePurchaseAction(
  purchaseId: string,
  _prevState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const customerId = String(
    formData.get('customer_id') ?? '',
  );

  const parsed = purchaseSchema.safeParse({
    customer_id: customerId,
    item_name: formData.get('item_name'),
    total_amount: formData.get('total_amount'),
    notes: formData.get('notes'),
    purchase_date: formData.get('purchase_date'),
  });

  if (!parsed.success) {
    return {
      success: false,
      fieldErrors: mapPurchaseFieldErrors(
        parsed.error.issues,
      ),
    };
  }

  const { userId, supabase } = await requireUser();

  const { data: purchase, error: purchaseError } =
    await supabase
      .from('purchases')
      .select('id, customer_id')
      .eq('id', purchaseId)
      .eq('owner_id', userId)
      .maybeSingle();

  if (purchaseError || !purchase) {
    return {
      success: false,
      message: 'عملية الشراء غير موجودة.',
    };
  }

  const customer =
    await getActiveCustomerForOwner(
      supabase,
      customerId,
      userId,
    );

  if (!customer) {
    return {
      success: false,
      message: messages.purchase.inactiveCustomer,
    };
  }

  const notes = parsed.data.notes?.trim()
    ? parsed.data.notes.trim()
    : null;

  const { error } = await supabase
    .from('purchases')
    .update({
      customer_id: customerId,
      item_name: parsed.data.item_name,
      total_amount: parsed.data.total_amount,
      notes,
      purchase_date: toIsoFromDateInput(
        parsed.data.purchase_date,
      ),
      updated_at: new Date().toISOString(),
    })
    .eq('id', purchaseId)
    .eq('owner_id', userId);

  if (error) {
    console.error('Failed to update purchase:', error);

    return {
      success: false,
      message: 'تعذر تعديل عملية الشراء.',
    };
  }

  revalidatePath(`/customers/${purchase.customer_id}`);
  revalidatePath(`/customers/${customerId}`);
  revalidatePath('/dashboard');

  redirect(`/customers/${customerId}`);
}

/* =========================
   حذف عملية شراء
========================= */

export async function deletePurchaseAction(
  purchaseId: string,
): Promise<
  | { success: true; customerId: string }
  | { success: false; message: string }
> {
  const { userId, supabase } = await requireUser();

  const { data: purchase, error: purchaseError } =
    await supabase
      .from('purchases')
      .select('id, customer_id')
      .eq('id', purchaseId)
      .eq('owner_id', userId)
      .maybeSingle();

  if (purchaseError || !purchase) {
    return {
      success: false,
      message: 'عملية الشراء غير موجودة.',
    };
  }

  const { error } = await supabase
    .from('purchases')
    .delete()
    .eq('id', purchaseId)
    .eq('owner_id', userId);

  if (error) {
    console.error('Failed to delete purchase:', error);

    return {
      success: false,
      message: 'تعذر حذف عملية الشراء.',
    };
  }

  revalidatePath(`/customers/${purchase.customer_id}`);
  revalidatePath('/dashboard');

  return {
    success: true,
    customerId: purchase.customer_id,
  };
}