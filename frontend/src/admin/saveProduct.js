// The data and the sizes of a product are saved with two requests. The one the
// API can refuse goes first, so a refused edit does not save half of it.
// `onCreated` is called as soon as a new product has an id.
export async function saveProduct(api, productId, { product, variants }, onCreated) {
  let id = productId;
  const saveSizes = () => api.patch(`/products/${id}/variants`, { variants });

  // A published product may not be left without sizes
  const sizesFirst = Boolean(id) && variants.length === 0;
  if (sizesFirst) await saveSizes();

  if (id) {
    await api.patch(`/products/${id}`, product);
  } else {
    id = (await api.post("/products", product)).id;
    onCreated(id);
  }

  // Otherwise the data goes first: a price of 0 or a hidden category is refused
  if (!sizesFirst) await saveSizes();

  return id;
}
