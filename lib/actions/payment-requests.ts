'use server';

import { randomUUID } from 'crypto';
import { revalidatePath } from 'next/cache';

import { logActivity } from '@/lib/actions/helpers';
import { requireUser } from '@/lib/auth';
import { getCustomerSession } from '@/lib/customer-session';
import { createAdminClient } from '@/lib/supabase/admin';
import type { ActionResult } from '@/lib/types/database';

const RECEIPTS_BUCKET = 'payment-receipts';
const MAX_RECEIPT_SIZE = 5 * 1024 * 1024;

const ALLOWED_RECEIPT_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

function getFileExtension(file: File): string | null {
  switch (file.type) {
    case 'image/jpeg':
      return 'jpg';
    case 'image/png':
      return 'png';
    case 'image/webp':
      return 'webp';
    default:
      return null;
  }
}

function cleanText(value: FormDataEntryValue | null): string {
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * إرسال طلب دفعة من حساب الزبون.
 */
export async function createPaymentRequestAction(
  _previousState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const session = await getCustomerSession();

  if (!session) {
    return {
      success: false,
      message: 'انتهت جلسة الدخول. سجّل الدخول مرة أخرى.',
    };
  }

  const amountValue = cleanText(formData.get('amount'));
  const transferMethod = cleanText(formData.get('transfer_method'));
  const customerNotes = cleanText(formData.get('customer_notes'));
  const receipt = formData.get('receipt');

  const amount = Number(amountValue);

  const fieldErrors: Record<string, string> = {};

  if (!Number.isFinite(amount) || amount <= 0) {
    fieldErrors.amount = 'أدخل مبلغًا صحيحًا أكبر من صفر.';
  }

  if (!transferMethod) {
    fieldErrors.transfer_method = 'اختر طريقة التحويل.';
  }

  if (!(receipt instanceof File) || receipt.size === 0) {
    fieldErrors.receipt = 'ارفع صورة إشعار التحويل.';
  } else {
    if (
      !ALLOWED_RECEIPT_TYPES.includes(
        receipt.type as (typeof ALLOWED_RECEIPT_TYPES)[number],
      )
    ) {
      fieldErrors.receipt = 'الصورة يجب أن تكون بصيغة JPG أو PNG أو WEBP.';
    }

    if (receipt.size > MAX_RECEIPT_SIZE) {
      fieldErrors.receipt = 'حجم الصورة يجب ألا يتجاوز 5 ميجابايت.';
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      success: false,
      fieldErrors,
    };
  }

  const admin = createAdminClient();

  const { data: customer, error: customerError } = await admin
    .from('customers')
    .select('id, owner_id, name, is_active, login_enabled')
    .eq('id', session.customerId)
    .eq('owner_id', session.ownerId)
    .maybeSingle();

  if (
    customerError ||
    !customer ||
    !customer.is_active ||
    !customer.login_enabled
  ) {
    return {
      success: false,
      message: 'تعذر العثور على حساب الزبون.',
    };
  }

  const receiptFile = receipt as File;
  const extension = getFileExtension(receiptFile);

  if (!extension) {
    return {
      success: false,
      fieldErrors: {
        receipt: 'صيغة الصورة غير مدعومة.',
      },
    };
  }

  const requestId = randomUUID();

  const receiptPath = `${customer.owner_id}/${customer.id}/${requestId}.${extension}`;

  const fileBuffer = Buffer.from(await receiptFile.arrayBuffer());

  const { error: uploadError } = await admin.storage
    .from(RECEIPTS_BUCKET)
    .upload(receiptPath, fileBuffer, {
      contentType: receiptFile.type,
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    console.error('Payment receipt upload error:', uploadError);

    return {
      success: false,
      message: 'تعذر رفع صورة إشعار التحويل.',
    };
  }

  const { error: insertError } = await admin.from('payment_requests').insert({
    id: requestId,
    owner_id: customer.owner_id,
    customer_id: customer.id,
    amount,
    transfer_method: transferMethod,
    receipt_path: receiptPath,
    customer_notes: customerNotes || null,
    status: 'pending',
  });

  if (insertError) {
    console.error('Payment request insert error:', insertError);

    await admin.storage.from(RECEIPTS_BUCKET).remove([receiptPath]);

    return {
      success: false,
      message: 'تعذر إرسال طلب الدفعة.',
    };
  }

  revalidatePath('/my-account');
  revalidatePath('/my-account/payment-request');
  revalidatePath('/payment-requests');
  revalidatePath('/dashboard');

  return {
    success: true,
    message: 'تم إرسال طلب الدفعة، وهو الآن قيد المراجعة.',
  };
}

/**
 * موافقة صاحب البسطة على طلب الدفعة.
 */
export async function approvePaymentRequestAction(
  requestId: string,
  _previousState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const { userId, supabase } = await requireUser();

  const ownerNotes = cleanText(formData.get("owner_notes"));

  const { data: request, error: requestError } = await supabase
    .from("payment_requests")
    .select(
      `
        id,
        owner_id,
        customer_id,
        amount,
        transfer_method,
        status
      `,
    )
    .eq("id", requestId)
    .eq("owner_id", userId)
    .maybeSingle();

  if (requestError || !request) {
    return {
      success: false,
      message: "طلب الدفعة غير موجود.",
    };
  }

  if (request.status !== "pending") {
    return {
      success: false,
      message: "تمت مراجعة هذا الطلب مسبقًا.",
    };
  }

  const { data: customer, error: customerError } = await supabase
    .from("customers")
    .select("id, name, is_active")
    .eq("id", request.customer_id)
    .eq("owner_id", userId)
    .maybeSingle();

  if (customerError || !customer) {
    return {
      success: false,
      message: "الزبون المرتبط بالطلب غير موجود.",
    };
  }

  const { data: approvedRequest, error: approvalError } =
    await supabase
      .from("payment_requests")
      .update({
        status: "approved",
        owner_notes: ownerNotes || null,
        reviewed_at: new Date().toISOString(),
        reviewed_by: userId,
      })
      .eq("id", request.id)
      .eq("owner_id", userId)
      .eq("status", "pending")
      .select("id")
      .maybeSingle();

  if (approvalError || !approvedRequest) {
    return {
      success: false,
      message: "تعذر اعتماد الطلب، أو تمت مراجعته من قبل.",
    };
  }

  const { error: paymentError } = await supabase
    .from("payments")
    .insert({
      owner_id: userId,
      customer_id: request.customer_id,
      amount: Number(request.amount),
      payment_method: request.transfer_method,
      notes: `دفعة معتمدة من طلب تحويل رقم ${request.id}`,
      payment_date: new Date().toISOString(),
    });

  if (paymentError) {
    console.error(
      "Payment insertion from request failed:",
      paymentError,
    );

    await supabase
      .from("payment_requests")
      .update({
        status: "pending",
        owner_notes: null,
        reviewed_at: null,
        reviewed_by: null,
      })
      .eq("id", request.id)
      .eq("owner_id", userId)
      .eq("status", "approved");

    return {
      success: false,
      message: "تعذر تسجيل الدفعة. لم تتم الموافقة على الطلب.",
    };
  }

  await logActivity(supabase, {
    ownerId: userId,
    customerId: request.customer_id,
    actionType: "payment_created",
    description: `تم اعتماد طلب دفعة بقيمة ${Number(
      request.amount,
    ).toFixed(2)} ₪ للزبون ${customer.name}`,
  });

  revalidatePath("/payment-requests");
  revalidatePath("/dashboard");
  revalidatePath(`/customers/${request.customer_id}`);
  revalidatePath("/my-account");

  return {
    success: true,
    message: "تم اعتماد الطلب وتسجيل الدفعة بنجاح.",
  };
}

/**
 * رفض طلب الدفعة من صاحب البسطة.
 */
export async function rejectPaymentRequestAction(
  requestId: string,
  _previousState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const { userId, supabase } = await requireUser();

  const ownerNotes = cleanText(formData.get("owner_notes"));

  if (!ownerNotes) {
    return {
      success: false,
      fieldErrors: {
        owner_notes: "اكتب سبب رفض الطلب.",
      },
    };
  }

  const { data: rejectedRequest, error } = await supabase
    .from("payment_requests")
    .update({
      status: "rejected",
      owner_notes: ownerNotes,
      reviewed_at: new Date().toISOString(),
      reviewed_by: userId,
    })
    .eq("id", requestId)
    .eq("owner_id", userId)
    .eq("status", "pending")
    .select("id, customer_id")
    .maybeSingle();

  if (error || !rejectedRequest) {
    return {
      success: false,
      message: "تعذر رفض الطلب، أو تمت مراجعته مسبقًا.",
    };
  }

  revalidatePath("/payment-requests");
  revalidatePath("/dashboard");
  revalidatePath("/my-account");

  return {
    success: true,
    message: "تم رفض طلب الدفعة.",
  };
}

/**
 * إنشاء رابط مؤقت لعرض صورة الإشعار لصاحب البسطة.
 */
export async function getPaymentReceiptSignedUrl(requestId: string): Promise<{
  success: boolean;
  url?: string;
  message?: string;
}> {
  const { userId, supabase } = await requireUser();

  const { data: request, error } = await supabase
    .from('payment_requests')
    .select('receipt_path')
    .eq('id', requestId)
    .eq('owner_id', userId)
    .maybeSingle();

  if (error || !request) {
    return {
      success: false,
      message: 'تعذر العثور على صورة التحويل.',
    };
  }

  const admin = createAdminClient();

  const { data, error: signedUrlError } = await admin.storage
    .from(RECEIPTS_BUCKET)
    .createSignedUrl(request.receipt_path, 60 * 10);

  if (signedUrlError || !data?.signedUrl) {
    return {
      success: false,
      message: 'تعذر فتح صورة التحويل.',
    };
  }

  return {
    success: true,
    url: data.signedUrl,
  };
}
