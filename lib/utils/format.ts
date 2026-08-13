// Use "en" locale to force English/Latin digits (0-9) for all numbers.
// The application remains Arabic/RTL; only numbers and dates use Latin digits.
const currencyFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

// Gregorian calendar, DD/MM/YYYY format with English digits.
function formatDateParts(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

export function formatCurrency(amount: number | string | null | undefined): string {
  const value = Number(amount ?? 0);
  if (Number.isNaN(value)) {
    return `₪0.00`;
  }
  return `₪${currencyFormatter.format(value)}`;
}

export function formatDate(date: string | null | undefined): string {
  if (!date) {
    return "—";
  }
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) {
    return "—";
  }
  return formatDateParts(parsed);
}

export function formatDateTime(date: string | null | undefined): string {
  if (!date) {
    return "—";
  }
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) {
    return "—";
  }
  const datePart = formatDateParts(parsed);
  const hours = String(parsed.getHours()).padStart(2, "0");
  const minutes = String(parsed.getMinutes()).padStart(2, "0");
  return `${datePart} ${hours}:${minutes}`;
}

export function toDateInputValue(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function toIsoFromDateInput(dateInput: string): string {
  return new Date(`${dateInput}T12:00:00`).toISOString();
}