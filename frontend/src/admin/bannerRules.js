// What the home banner form accepts and sends.

// Where the button of the banner can lead
export function targetOptions(categories) {
  return [
    { value: "all", label: "Todo el catálogo" },
    { value: "new", label: "Novedades" },
    ...categories
      .filter((category) => category.active)
      .map((category) => ({ value: category.slug, label: category.name })),
  ];
}

export function readBanner(values) {
  const title = values.title.trim();
  const linkText = values.linkText.trim();
  if (!title) return { error: "Escribí el título de la portada." };
  if (!linkText) return { error: "Escribí el texto del botón." };

  return { banner: { title, linkText, linkTarget: values.linkTarget } };
}
