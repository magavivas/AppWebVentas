import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../database/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import { isProductImagePath } from '../storage/image-path.js';
import { StorageService } from '../storage/storage.service.js';
import { RegisterImageDto, UpdateImagesDto } from './dto/images.dto.js';
import { ProductsService } from './products.service.js';

@Injectable()
export class ProductImagesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly products: ProductsService,
  ) {}

  async register(productId: string, { path, altText }: RegisterImageDto) {
    if (!isProductImagePath(path, productId)) {
      throw new BadRequestException('path does not belong to this product');
    }
    if (await this.isRegistered(path)) {
      throw new ConflictException('This image is already registered');
    }
    if (!(await this.storage.exists(path))) {
      throw new BadRequestException('No file was uploaded at this path');
    }

    try {
      await this.withLockedProduct(productId, async (tx) => {
        const last = await tx.productImage.findFirst({
          where: { productId },
          orderBy: { position: 'desc' },
          select: { position: true },
        });
        await tx.productImage.create({
          data: {
            productId,
            storagePath: path,
            altText,
            position: last ? last.position + 1 : 0,
            // The first image becomes the primary one
            isPrimary: !last,
          },
        });
      });
    } catch (error) {
      await this.discard(path);
      throw error;
    }
    return this.products.findOne(productId);
  }

  async update(productId: string, { images }: UpdateImagesDto) {
    if (images.filter((image) => image.isPrimary).length > 1) {
      throw new BadRequestException('Only one image can be primary');
    }

    await this.withLockedProduct(productId, async (tx) => {
      const current = await tx.productImage.findMany({
        where: { productId },
        select: { id: true, isPrimary: true },
      });
      const ids = new Set(current.map((image) => image.id));
      if (
        images.length !== ids.size ||
        !images.every((image) => ids.has(image.id))
      ) {
        throw new BadRequestException(
          'images must list every image of the product, and only those',
        );
      }

      const primaryId = (
        images.find((image) => image.isPrimary) ??
        current.find((image) => image.isPrimary)
      )?.id;

      // Cleared first: the database allows only one primary at any moment
      await tx.productImage.updateMany({
        where: { productId },
        data: { isPrimary: false },
      });
      for (const [position, { id, altText }] of images.entries()) {
        await tx.productImage.update({
          where: { id },
          data: { position, altText, isPrimary: id === primaryId },
        });
      }
    });
    return this.products.findOne(productId);
  }

  async remove(imageId: string) {
    const image = await this.prisma.productImage.findUnique({
      where: { id: imageId },
      select: { productId: true, storagePath: true },
    });
    if (!image) {
      throw new NotFoundException('Image not found');
    }

    // File first: if the storage fails, nothing changes and it can be retried
    await this.storage.remove([image.storagePath]);

    await this.withLockedProduct(image.productId, async (tx) => {
      const deleted = await tx.productImage.delete({ where: { id: imageId } });
      if (!deleted.isPrimary) {
        return;
      }
      const next = await tx.productImage.findFirst({
        where: { productId: image.productId },
        orderBy: { position: 'asc' },
        select: { id: true },
      });
      if (next) {
        await tx.productImage.update({
          where: { id: next.id },
          data: { isPrimary: true },
        });
      }
    });
  }

  // Runs image changes one at a time for each product, so two uploads at once
  // cannot take the same position or both become primary.
  private withLockedProduct(
    productId: string,
    work: (tx: Prisma.TransactionClient) => Promise<void>,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const found = await tx.$queryRaw<unknown[]>`
        SELECT id FROM products WHERE id = ${productId}::uuid FOR UPDATE`;
      if (found.length === 0) {
        throw new NotFoundException('Product not found');
      }
      await work(tx);
      // Changing the images counts as editing the product
      await tx.product.update({
        where: { id: productId },
        data: { updatedAt: new Date() },
      });
    });
  }

  private async isRegistered(storagePath: string) {
    const image = await this.prisma.productImage.findUnique({
      where: { storagePath },
      select: { id: true },
    });
    return image !== null;
  }

  // Removes the file of a failed registration, unless another request used it
  private async discard(path: string) {
    try {
      if (!(await this.isRegistered(path))) {
        await this.storage.remove([path]);
      }
    } catch {
      // The original error matters more; the file can be removed by hand
    }
  }
}
