// The data and the sizes of a product are saved with two requests. The one the
// API can refuse goes first, so a refused edit does not save half of it.
// `onCreated` is called as soon as a new product has an id, and `onProgress`
// receives how much is done, from 0 to 1.
export async function saveProduct(
  api,
  productId,
  { product, variants },
  onCreated,
  onProgress = () => {},
) {
  let id = productId;
  const saveSizes = async () => {
    await api.patch(`/products/${id}/variants`, { variants });
    onProgress(1);
  };
  onProgress(0);

  // A published product may not be left without sizes
  const sizesFirst = Boolean(id) && variants.length === 0;
  if (sizesFirst) {
    await saveSizes();
    onProgress(0.5);
  }

  if (id) {
    await api.patch(`/products/${id}`, product);
  } else {
    id = (await api.post("/products", product)).id;
    onCreated(id);
  }
  if (!sizesFirst) onProgress(0.5);

  // Otherwise the data goes first: a price of 0 or a hidden category is refused
  if (!sizesFirst) await saveSizes();

  return id;
}
