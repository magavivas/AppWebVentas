// General store settings. A change here applies to the whole site.

export const STORE_NAME = "Malva Store";

// WhatsApp number in the international format wa.me requires:
// 54 (Argentina) + 9 (mobile) + area code without 0 + number without 15.
// Digits only: no "+", spaces or dashes.
export const WHATSAPP_PHONE = "5493513194345";

// Shown in the footer only when filled in.
export const EMAIL = "";
export const INSTAGRAM = ""; // user name without "@"

export const CITY = "Córdoba, Argentina";
export const TOP_BAR_TEXT = "Envío gratis a partir de $100.000";
export const FREE_SHIPPING_FROM = 100000;

// Large picture at the top of the home page. It will be edited from the admin
// panel, so it has the same fields as HomeBanner in docs/Data_Model.md.
export const HOME_BANNER = {
  title: "Nueva temporada",
  linkText: "Ver colección",
  linkTarget: "all", // "all", "new" or a category slug
  image: "", // path in public/, e.g. "/portada.jpg"
};

// Fixed block at the bottom of the home page.
export const EDITORIAL = {
  title: "Prendas para usar",
  highlight: "todos los días",
  text: "Cortes que acompañan, telas lindas y talles pensados para el cuerpo real. Elegí tus favoritas y armamos tu pedido por WhatsApp.",
  linkText: "Descubrí la colección",
  image: "", // path in public/
};

export function buildWhatsAppUrl(message) {
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
}
