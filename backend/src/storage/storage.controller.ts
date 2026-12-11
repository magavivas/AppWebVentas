import { randomUUID } from 'node:crypto';
import {
  Body,
  Controller,
  NotFoundException,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminGuard } from '../auth/admin.guard.js';
import { ApiResponses } from '../common/api-responses.js';
import { PrismaService } from '../database/prisma.service.js';
import { UploadUrlDto } from './dto/upload-url.dto.js';
import { IMAGE_EXTENSIONS } from './image-types.js';
import { StorageService } from './storage.service.js';

@ApiTags('storage (admin)')
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller('storage')
export class StorageController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  @Post('upload-url')
  @ApiOperation({
    summary: 'Signed URL to upload an image',
    description:
      'Send the file with PUT to `uploadUrl`, with its Content-Type. Then register `path` on the product. JPEG, PNG or WebP, up to 5 MB.',
  })
  @ApiResponses(201, 400, 401, 403, 404)
  async createUploadUrl(@Body() { productId, contentType }: UploadUrlDto) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      select: { id: true },
    });
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const extension = IMAGE_EXTENSIONS[contentType];
    const path = `products/${product.id}/${randomUUID()}.${extension}`;
    return { path, uploadUrl: await this.storage.createUploadUrl(path) };
  }
}
