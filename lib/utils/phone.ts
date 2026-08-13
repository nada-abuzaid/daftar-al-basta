export function normalizePhoneForWhatsApp(
  phone: string | null | undefined,
): string | null {
  if (!phone?.trim()) {
    return null;
  }

  let cleaned = phone.replace(/[\s\-+]/g, "");

  if (cleaned.startsWith("0")) {
    cleaned = `970${cleaned.slice(1)}`;
  }

  if (!cleaned.startsWith("970")) {
    return null;
  }

  if (!/^\d+$/.test(cleaned) || cleaned.length < 11) {
    return null;
  }

  return cleaned;
}

export function getWhatsAppUrl(phone: string | null | undefined, message: string): string | null {
  const normalized = normalizePhoneForWhatsApp(phone);
  if (!normalized) {
    return null;
  }

  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}
