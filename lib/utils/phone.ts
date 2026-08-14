export function normalizeWhatsAppPhone(
  phone: string | null | undefined,
): string | null {
  if (!phone) {
    return null;
  }

  const cleaned = phone.replace(/\D/g, '');

  // أرقام مخزنة بصيغة دولية 970
  if (/^9705[69]\d{7}$/.test(cleaned)) {
    return cleaned;
  }

  // أرقام مخزنة بصيغة دولية 972
  if (/^9725[69]\d{7}$/.test(cleaned)) {
    return cleaned;
  }

  // الصيغة المحلية القديمة مثل 0591234567 أو 0561234567
  if (/^05[69]\d{7}$/.test(cleaned)) {
    return `970${cleaned.slice(1)}`;
  }

  return null;
}

export function getWhatsAppUrl(
  phone: string | null | undefined,
  message: string,
): string | null {
  const normalizedPhone = normalizeWhatsAppPhone(phone);

  if (!normalizedPhone) {
    return null;
  }

  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
}