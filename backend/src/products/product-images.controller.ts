import {
  Body,
  Controller,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminGuard } from '../auth/admin.guard.js';
import { ApiResponses } from '../common/api-responses.js';
import { RegisterImageDto, UpdateImagesDto } from './dto/images.dto.js';
import { ProductImagesService } from './product-images.service.js';

@ApiTags('product images (admin)')
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller('products/:id/images')
export class ProductImagesController {
  constructor(private readonly images: ProductImagesService) {}

  @Post()
  @ApiOperation({ summary: 'Register an uploaded image' })
  @ApiResponses(201, 400, 401, 403, 404, 409)
  register(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RegisterImageDto,
  ) {
    return this.images.register(id, dto);
  }

  @Patch()
  @ApiOperation({ summary: 'Reorder, set primary, edit alt text' })
  @ApiResponses(200, 400, 401, 403, 404)
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateImagesDto) {
    return this.images.update(id, dto);
  }
}
