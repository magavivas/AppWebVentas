import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { slugify } from '../common/slugify.js';
import { PrismaService } from '../database/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto.js';

const ORDER: Prisma.CategoryOrderByWithRelationInput[] = [
  { displayOrder: 'asc' },
  { name: 'asc' },
];

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  findActive() {
    return this.prisma.category.findMany({
      where: { active: true },
      orderBy: ORDER,
      select: { id: true, name: true, slug: true },
    });
  }

  async findAll() {
    const categories = await this.prisma.category.findMany({
      orderBy: ORDER,
      include: { _count: { select: { products: true } } },
    });

    return categories.map(({ _count, ...category }) => ({
      ...category,
      productCount: _count.products,
    }));
  }

  async create(dto: CreateCategoryDto) {
    await this.assertNameIsFree(dto.name);

    return this.prisma.category.create({
      data: { ...dto, slug: await this.buildSlug(dto.name) },
    });
  }

  // The slug is not touched on rename, so shared links keep working.
  async update(id: string, dto: UpdateCategoryDto) {
    if (dto.name !== undefined) {
      await this.assertNameIsFree(dto.name, id);
    }

    // A missing id makes Prisma throw P2025, which becomes a 404
    return this.prisma.category.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }
    if (category._count.products > 0) {
      throw new ConflictException(
        'The category has products. Deactivate it instead.',
      );
    }

    await this.prisma.category.delete({ where: { id } });
  }

  // The database constraint is case-sensitive; "jeans" and "Jeans" must clash.
  private async assertNameIsFree(name: string, ignoreId?: string) {
    const existing = await this.prisma.category.findFirst({
      where: {
        name: { equals: name, mode: 'insensitive' },
        ...(ignoreId && { id: { not: ignoreId } }),
      },
    });

    if (existing) {
      throw new ConflictException('A category with that name already exists');
    }
  }

  // A renamed category keeps its old slug, so a new one may need a suffix.
  private async buildSlug(name: string) {
    const base = slugify(name);
    if (!base) {
      throw new BadRequestException('name must contain letters or numbers');
    }

    let slug = base;
    for (
      let suffix = 2;
      await this.prisma.category.findUnique({ where: { slug } });
      suffix++
    ) {
      slug = `${base}-${suffix}`;
    }
    return slug;
  }
}
