// Moves a category one place and returns only the changes to save.
// `offset` is -1 (up) or 1 (down).
export function moveCategory(categories, index, offset) {
  const target = index + offset;
  if (target < 0 || target >= categories.length) return [];

  const ordered = [...categories];
  [ordered[index], ordered[target]] = [ordered[target], ordered[index]];

  return ordered
    .map((category, position) => ({ category, position }))
    .filter(({ category, position }) => category.displayOrder !== position)
    .map(({ category, position }) => ({
      id: category.id,
      displayOrder: position,
    }));
}

// A new category goes at the end of the list
export function nextDisplayOrder(categories) {
  return categories.reduce(
    (next, category) => Math.max(next, category.displayOrder + 1),
    0,
  );
}
