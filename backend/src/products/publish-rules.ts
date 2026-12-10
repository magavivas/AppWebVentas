// What a product needs to be published (docs/Data_Model.md, section 3).
// The name is not listed: it is required to create or edit a product.
export interface Publishable {
  price: number;
  categoryActive: boolean;
  sizeCount: number;
}

export function publishProblems({
  price,
  categoryActive,
  sizeCount,
}: Publishable): string[] {
  return [
    price <= 0 && 'The price must be greater than 0',
    !categoryActive && 'The category must be active',
    sizeCount === 0 && 'The product needs at least one size',
  ].filter((problem) => problem !== false);
}
