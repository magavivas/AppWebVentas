import { Prisma } from '../generated/prisma/client.js';

export const PRODUCT_INCLUDE = {
  category: { select: { id: true, name: true, slug: true } },
  images: { orderBy: { position: 'asc' } },
  variants: { orderBy: { position: 'asc' } },
} satisfies Prisma.ProductInclude;

export type ProductRecord = Prisma.ProductGetPayload<{
  include: typeof PRODUCT_INCLUDE;
}>;

// Shape described in docs/Data_Model.md, section 5
export function toProductResponse(
  product: ProductRecord,
  imageUrl: (path: string) => string,
) {
  return {
    id: product.id,
    name: product.name,
    description: product.description,
    price: product.price,
    color: product.color,
    category: product.category,
    images: product.images.map((image) => ({
      id: image.id,
      url: imageUrl(image.storagePath),
      altText: image.altText,
      position: image.position,
      isPrimary: image.isPrimary,
    })),
    variants: product.variants.map(({ id, size, stock, position }) => ({
      id,
      size,
      stock,
      position,
    })),
  };
}

export function toAdminProductResponse(
  product: ProductRecord,
  imageUrl: (path: string) => string,
) {
  return {
    ...toProductResponse(product, imageUrl),
    status: product.status,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
}
