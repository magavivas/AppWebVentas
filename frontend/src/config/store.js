// General store settings. A change here applies to the whole site.

export const STORE_NAME = "Malva Store";

// WhatsApp number in the international format wa.me requires:
// 54 (Argentina) + 9 (mobile) + area code without 0 + number without 15.
// Digits only: no "+", spaces or dashes.
export const WHATSAPP_PHONE = "5493513194345";

export function buildWhatsAppUrl(message) {
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
}
