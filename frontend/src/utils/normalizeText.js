// "  Pantalón " -> "pantalon", so searches ignore accents and capital letters.
export function normalizeText(text) {
  return text
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}
