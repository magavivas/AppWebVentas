import {
  Controller,
  Delete,
  HttpCode,
  Param,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminGuard } from '../auth/admin.guard.js';
import { ApiResponses } from '../common/api-responses.js';
import { ProductImagesService } from './product-images.service.js';

@ApiTags('product images (admin)')
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller('storage/images')
export class StorageImagesController {
  constructor(private readonly images: ProductImagesService) {}

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete an image and its file' })
  @ApiResponses(204, 400, 401, 403, 404)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.images.remove(id);
  }
}
