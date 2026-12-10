import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Page, toSkipTake } from '../common/pagination.js';
import { PrismaService } from '../database/prisma.service.js';
import { ProductStatus } from '../generated/prisma/client.js';
import { AdminProductQueryDto } from './dto/product-query.dto.js';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto.js';
import { ReplaceVariantsDto } from './dto/variants.dto.js';
import { buildOrderBy, buildWhere } from './product-filters.js';
import { PRODUCT_INCLUDE, toAdminProductResponse } from './product.mapper.js';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    query: AdminProductQueryDto,
  ): Promise<Page<ReturnType<typeof toAdminProductResponse>>> {
    const where = {
      ...buildWhere(query),
      ...(query.status && { status: query.status }),
    };

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        orderBy: buildOrderBy(query.sort),
        include: PRODUCT_INCLUDE,
        ...toSkipTake(query),
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      items: products.map(toAdminProductResponse),
      page: query.page,
      limit: query.limit,
      total,
    };
  }

  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: PRODUCT_INCLUDE,
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return toAdminProductResponse(product);
  }

  // The status is not accepted here: every product starts as DRAFT
  async create(dto: CreateProductDto) {
    await this.assertCategoryExists(dto.categoryId);

    const product = await this.prisma.product.create({
      data: dto,
      include: PRODUCT_INCLUDE,
    });
    return toAdminProductResponse(product);
  }

  async update(id: string, dto: UpdateProductDto) {
    if (dto.categoryId !== undefined) {
      await this.assertCategoryExists(dto.categoryId);
    }

    // A missing id makes Prisma throw P2025, which becomes a 404
    const product = await this.prisma.product.update({
      where: { id },
      data: dto,
      include: PRODUCT_INCLUDE,
    });
    return toAdminProductResponse(product);
  }

  // A single nested write, so Prisma runs it as one transaction: either the
  // whole list is replaced or nothing changes.
  async replaceVariants(id: string, { variants }: ReplaceVariantsDto) {
    const product = await this.prisma.product.update({
      where: { id },
      data: {
        // Changing the sizes counts as editing the product
        updatedAt: new Date(),
        variants: {
          deleteMany: {},
          createMany: {
            data: variants.map(({ size, stock }, position) => ({
              size,
              stock,
              position,
            })),
          },
        },
      },
      include: PRODUCT_INCLUDE,
    });
    return toAdminProductResponse(product);
  }

  async remove(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      select: { status: true },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }
    if (product.status !== ProductStatus.DRAFT) {
      throw new ConflictException(
        'Only drafts can be deleted. Archive the product instead.',
      );
    }

    await this.prisma.product.delete({ where: { id } });
  }

  private async assertCategoryExists(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!category) {
      throw new BadRequestException('categoryId does not match any category');
    }
  }
}
