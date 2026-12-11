import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Page, toSkipTake } from '../common/pagination.js';
import { PrismaService } from '../database/prisma.service.js';
import { Prisma, ProductStatus } from '../generated/prisma/client.js';
import {
  AdminProductQueryDto,
  ProductQueryDto,
} from './dto/product-query.dto.js';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto.js';
import { ChangeStatusDto } from './dto/status.dto.js';
import { ReplaceVariantsDto } from './dto/variants.dto.js';
import { buildOrderBy, buildWhere } from './product-filters.js';
import {
  PRODUCT_INCLUDE,
  ProductRecord,
  toAdminProductResponse,
  toProductResponse,
} from './product.mapper.js';
import { publishProblems } from './publish-rules.js';
import { productFolder } from '../storage/image-path.js';
import { StorageService } from '../storage/storage.service.js';

// The store only sees published products of active categories
const PUBLIC_WHERE = {
  status: ProductStatus.PUBLISHED,
  category: { active: true },
} satisfies Prisma.ProductWhereInput;

@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  private readonly toResponse = (product: ProductRecord) =>
    toProductResponse(product, (path) => this.storage.publicUrl(path));

  private readonly toAdminResponse = (product: ProductRecord) =>
    toAdminProductResponse(product, (path) => this.storage.publicUrl(path));

  findPublished(query: ProductQueryDto) {
    // AND keeps the category filter from replacing the public conditions
    const where = { AND: [PUBLIC_WHERE, buildWhere(query)] };
    return this.findPage(where, query, this.toResponse);
  }

  async findPublishedById(id: string) {
    const product = await this.prisma.product.findFirst({
      where: { id, ...PUBLIC_WHERE },
      include: PRODUCT_INCLUDE,
    });

    // Hidden products answer the same as missing ones
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return this.toResponse(product);
  }

  findAll(query: AdminProductQueryDto) {
    const where = {
      ...buildWhere(query),
      ...(query.status && { status: query.status }),
    };
    return this.findPage(where, query, this.toAdminResponse);
  }

  private async findPage<T>(
    where: Prisma.ProductWhereInput,
    query: ProductQueryDto,
    toResponse: (product: ProductRecord) => T,
  ): Promise<Page<T>> {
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
      items: products.map((product) => toResponse(product)),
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
    return this.toAdminResponse(product);
  }

  // The status is not accepted here: every product starts as DRAFT
  async create(dto: CreateProductDto) {
    await this.assertCategoryExists(dto.categoryId);

    const product = await this.prisma.product.create({
      data: dto,
      include: PRODUCT_INCLUDE,
    });
    return this.toAdminResponse(product);
  }

  async update(id: string, dto: UpdateProductDto) {
    if (dto.categoryId !== undefined) {
      await this.assertCategoryExists(dto.categoryId);
    }
    await this.assertStaysPublishable(id, dto);

    // A missing id makes Prisma throw P2025, which becomes a 404
    const product = await this.prisma.product.update({
      where: { id },
      data: dto,
      include: PRODUCT_INCLUDE,
    });
    return this.toAdminResponse(product);
  }

  // A single nested write, so Prisma runs it as one transaction: either the
  // whole list is replaced or nothing changes.
  async replaceVariants(id: string, { variants }: ReplaceVariantsDto) {
    if (variants.length === 0) {
      await this.assertStaysPublishable(id, { sizeCount: 0 });
    }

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
    return this.toAdminResponse(product);
  }

  async changeStatus(id: string, { status }: ChangeStatusDto) {
    if (status === ProductStatus.PUBLISHED) {
      await this.assertCanBePublished(id);
    }

    const product = await this.prisma.product.update({
      where: { id },
      data: { status },
      include: PRODUCT_INCLUDE,
    });
    return this.toAdminResponse(product);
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

    // Files first: if the storage fails, the draft stays and can be retried
    await this.storage.removeFolder(productFolder(id));
    await this.prisma.product.delete({ where: { id } });
  }

  private async assertCanBePublished(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      select: {
        price: true,
        category: { select: { active: true } },
        _count: { select: { variants: true } },
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const problems = publishProblems({
      price: product.price,
      categoryActive: product.category.active,
      sizeCount: product._count.variants,
    });
    if (problems.length > 0) {
      throw new ConflictException(problems);
    }
  }

  // An edit must not leave a published product incomplete. Only what is being
  // changed is checked, so other edits still work if its category was disabled.
  private async assertStaysPublishable(
    id: string,
    changes: { price?: number; categoryId?: string; sizeCount?: number },
  ) {
    const { price, categoryId, sizeCount } = changes;
    if (
      price === undefined &&
      categoryId === undefined &&
      sizeCount === undefined
    ) {
      return;
    }

    const product = await this.prisma.product.findUnique({
      where: { id },
      select: { status: true, categoryId: true },
    });
    // A missing product is reported by the write that follows
    if (product?.status !== ProductStatus.PUBLISHED) {
      return;
    }

    let categoryActive = true;
    if (categoryId !== undefined && categoryId !== product.categoryId) {
      const category = await this.prisma.category.findUnique({
        where: { id: categoryId },
        select: { active: true },
      });
      categoryActive = category?.active ?? false;
    }

    const problems = publishProblems({
      price: price ?? 1,
      categoryActive,
      sizeCount: sizeCount ?? 1,
    });
    if (problems.length > 0) {
      throw new ConflictException(problems);
    }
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
