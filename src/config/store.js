// Configuración general de la tienda. Modificar acá para que el cambio
// se aplique en todo el sitio.

export const STORE_NAME = "Malva Store";

// Número de WhatsApp en formato internacional, como lo requiere wa.me:
// 54 (Argentina) + 9 (celular) + código de área sin 0 + número sin 15.
// Solo dígitos: sin "+", espacios ni guiones.
export const WHATSAPP_PHONE = "5493513194345";

export function buildWhatsAppUrl(message) {
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
}
