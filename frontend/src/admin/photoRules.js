export function moveItem(items, index, offset) {
  const target = index + offset;
  if (target < 0 || target >= items.length) return items;

  const moved = [...items];
  [moved[index], moved[target]] = [moved[target], moved[index]];
  return moved;
}

// Body of PATCH /products/:id/images: every photo, in gallery order
export function imagesPayload(images, { primaryId, altText } = {}) {
  return {
    images: images.map(({ id }) => ({
      id,
      ...(id === primaryId && { isPrimary: true }),
      ...(altText?.id === id && { altText: altText.value }),
    })),
  };
}
