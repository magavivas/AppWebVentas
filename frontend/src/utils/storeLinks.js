// Menu entries shared by the header and the side menu.
export const categoryPath = (slug) => `/tienda?categoria=${slug}`;

export function getStoreLinks(categories) {
  return [
    { label: "Inicio", to: "/" },
    { label: "Novedades", to: "/novedades" },
    ...categories.map((category) => ({
      label: category.name,
      to: categoryPath(category.slug),
    })),
  ];
}

// "all", "new" or a category slug, as in HomeBanner (docs/Data_Model.md).
export function bannerPath(target) {
  if (target === "all") return "/tienda";
  if (target === "new") return "/novedades";
  return categoryPath(target);
}
