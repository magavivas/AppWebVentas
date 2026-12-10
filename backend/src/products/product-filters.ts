import { Prisma } from '../generated/prisma/client.js';
import { ProductQueryDto, ProductSort } from './dto/product-query.dto.js';

export function buildWhere({
  category,
  search,
}: ProductQueryDto): Prisma.ProductWhereInput {
  return {
    ...(category && { category: { slug: category } }),
    ...(search && { name: { contains: search, mode: 'insensitive' } }),
  };
}

const SORTS: Record<ProductSort, Prisma.ProductOrderByWithRelationInput> = {
  newest: { createdAt: 'desc' },
  price_asc: { price: 'asc' },
  price_desc: { price: 'desc' },
  name: { name: 'asc' },
};

// The id breaks ties so pages never repeat or skip products
export function buildOrderBy(
  sort: ProductSort,
): Prisma.ProductOrderByWithRelationInput[] {
  return [SORTS[sort], { id: 'asc' }];
}
