// What can be done with a product in each status
export const ACTIONS = {
  DRAFT: [
    { status: "PUBLISHED", label: "Publicar en la tienda" },
    { status: "ARCHIVED", label: "Archivar producto" },
  ],
  PUBLISHED: [
    { status: "DRAFT", label: "Ocultar de la tienda" },
    { status: "ARCHIVED", label: "Archivar producto" },
  ],
  ARCHIVED: [
    { status: "DRAFT", label: "Volver a borrador" },
    { status: "PUBLISHED", label: "Publicar en la tienda" },
  ],
};

export const EXPLANATIONS = {
  DRAFT: "Borrador: no se ve en la tienda.",
  PUBLISHED: "Publicado: se ve en la tienda.",
  ARCHIVED: "Archivado: retirado de la tienda, pero guardado.",
};

// Messages of the API (publish-rules.ts) in the words of the panel
const PROBLEMS = {
  "The price must be greater than 0": "Un precio mayor a 0.",
  "The category must be active": "Una categoría visible (no oculta).",
  "The product needs at least one size": "Al menos un talle.",
};

// What is missing to publish, or [] if the error is about something else
export function missingToPublish(error) {
  if (error.status !== 409 || !Array.isArray(error.details)) return [];
  return error.details.map((detail) => PROBLEMS[detail] ?? detail);
}

// What a product still lacks to be published, from what the form shows
export function missingFromForm({ name, priceInCents, category, sizes }) {
  const missing = [];
  if (!name.trim()) missing.push("Un nombre.");
  if (!(priceInCents > 0)) missing.push(PROBLEMS["The price must be greater than 0"]);
  if (!category?.active) missing.push(PROBLEMS["The category must be active"]);
  if (sizes.filter((row) => row.size.trim()).length === 0) {
    missing.push(PROBLEMS["The product needs at least one size"]);
  }
  return missing;
}
