'use server';

import bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { encryptCustomerPassword } from '@/lib/customer-password-crypto';
import { decryptCustomerPassword } from '@/lib/customer-password-crypto';
import { getActiveCustomerForOwner, logActivity } from '@/lib/actions/helpers';
import { requireUser } from '@/lib/auth';
import { messages } from '@/lib/messages/ar';
import type { ActionResult } from '@/lib/types/database';
import { customerSchema } from '@/lib/validations/customer';

function mapCustomerFieldErrors(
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

function emptyToNull(value: string | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function generateCustomerPassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = randomBytes(6);

  let randomPart = '';

  for (let i = 0; i < 6; i++) {
    randomPart += chars[bytes[i] % chars.length];
  }

  return `Basta-${randomPart}`;
}

export async function createCustomerAction(
  _prevState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = customerSchema.safeParse({
    name: formData.get('name'),
    phone: formData.get('phone'),
    address: formData.get('address'),
    notes: formData.get('notes'),
  });

  if (!parsed.success) {
    return {
      success: false,
      fieldErrors: mapCustomerFieldErrors(parsed.error.issues),
    };
  }

  const { userId, supabase } = await requireUser();

  const phone = emptyToNull(parsed.data.phone);

  if (!phone) {
    return {
      success: false,
      fieldErrors: {
        phone: 'رقم الجوال مطلوب.',
      },
    };
  }

  const { data: existingCustomers, error: existingCustomerError } =
    await supabase
      .from('customers')
      .select('id')
      .eq('owner_id', userId)
      .eq('phone', phone)
      .limit(1);

  if (existingCustomerError) {
    console.error(
      'Failed to check duplicate customer phone:',
      existingCustomerError,
    );

    return {
      success: false,
      message: 'حدث خطأ أثناء التحقق من رقم الجوال. حاول مرة أخرى.',
    };
  }

  if (existingCustomers && existingCustomers.length > 0) {
    return {
      success: false,
      fieldErrors: {
        phone: 'رقم الجوال مسجل لزبون آخر.',
      },
    };
  }

  const generatedPassword = generateCustomerPassword();

  const passwordHash = await bcrypt.hash(generatedPassword, 12);

  const passwordEncrypted = encryptCustomerPassword(generatedPassword);

  const { data, error } = await supabase
    .from('customers')
    .insert({
      owner_id: userId,
      name: parsed.data.name,
      phone: emptyToNull(parsed.data.phone),
      address: emptyToNull(parsed.data.address),
      notes: emptyToNull(parsed.data.notes),

      statement_token: crypto.randomUUID(),

      is_active: true,

      password_hash: passwordHash,
      login_enabled: true,
      password_encrypted: passwordEncrypted,
    })
    .select('id, name')
    .single();

  if (error || !data) {
    return {
      success: false,
      message: messages.customers.createError,
    };
  }

  await logActivity(supabase, {
    ownerId: userId,
    customerId: data.id,
    actionType: 'customer_created',
    description: `تم إنشاء زبون جديد: ${data.name}`,
  });

  revalidatePath('/customers');
  revalidatePath('/dashboard');

  return {
    success: true,
    message: 'تم إنشاء الزبون وتفعيل حسابه بنجاح.',
    customerId: data.id,
    generatedPassword,
  };
}

export async function updateCustomerAction(
  customerId: string,
  _prevState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = customerSchema.safeParse({
    name: formData.get('name'),
    phone: formData.get('phone'),
    address: formData.get('address'),
    notes: formData.get('notes'),
  });

  if (!parsed.success) {
    return {
      success: false,
      fieldErrors: mapCustomerFieldErrors(parsed.error.issues),
    };
  }

  const { userId, supabase } = await requireUser();

  const existing = await getActiveCustomerForOwner(
    supabase,
    customerId,
    userId,
    {
      requireActive: false,
    },
  );

  if (!existing) {
    return {
      success: false,
      message: messages.customers.notFound,
    };
  }

  const { error } = await supabase
    .from('customers')
    .update({
      name: parsed.data.name,
      phone: emptyToNull(parsed.data.phone),
      address: emptyToNull(parsed.data.address),
      notes: emptyToNull(parsed.data.notes),
      updated_at: new Date().toISOString(),
    })
    .eq('id', customerId)
    .eq('owner_id', userId);

  if (error) {
    return {
      success: false,
      message: messages.customers.updateError,
    };
  }

  await logActivity(supabase, {
    ownerId: userId,
    customerId,
    actionType: 'customer_updated',
    description: `تم تحديث بيانات الزبون: ${parsed.data.name}`,
  });

  revalidatePath('/customers');
  revalidatePath(`/customers/${customerId}`);
  revalidatePath('/dashboard');

  redirect(`/customers/${customerId}`);
}

export async function archiveCustomerAction(
  customerId: string,
): Promise<ActionResult> {
  const { userId, supabase } = await requireUser();

  const existing = await getActiveCustomerForOwner(
    supabase,
    customerId,
    userId,
  );

  if (!existing) {
    return {
      success: false,
      message: messages.customers.notFound,
    };
  }

  const { error } = await supabase
    .from('customers')
    .update({
      is_active: false,
      updated_at: new Date().toISOString(),
    })
    .eq('id', customerId)
    .eq('owner_id', userId);

  if (error) {
    return {
      success: false,
      message: messages.customers.archiveError,
    };
  }

  await logActivity(supabase, {
    ownerId: userId,
    customerId,
    actionType: 'customer_archived',
    description: `تم أرشفة الزبون: ${existing.name}`,
  });

  revalidatePath('/customers');
  revalidatePath('/dashboard');

  redirect('/customers');
}

export async function getCustomerPasswordAction(
  customerId: string,
): Promise<
  | { success: true; password: string }
  | { success: false; message: string }
> {
  const { userId, supabase } = await requireUser();

  const { data: customer, error } = await supabase
    .from('customers')
    .select('id, password_encrypted, login_enabled')
    .eq('id', customerId)
    .eq('owner_id', userId)
    .maybeSingle();

  if (error || !customer) {
    return {
      success: false,
      message: 'تعذر العثور على حساب الزبون.',
    };
  }

  if (!customer.login_enabled) {
    return {
      success: false,
      message: 'حساب الدخول غير مفعّل لهذا الزبون.',
    };
  }

  if (!customer.password_encrypted) {
    return {
      success: false,
      message: 'كلمة المرور غير متاحة لهذا الحساب.',
    };
  }

  try {
    const password = decryptCustomerPassword(
      customer.password_encrypted,
    );

    return {
      success: true,
      password,
    };
  } catch (error) {
    console.error('Failed to decrypt customer password:', error);

    return {
      success: false,
      message: 'تعذر عرض كلمة المرور.',
    };
  }
}