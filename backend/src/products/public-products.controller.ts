import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiResponses } from '../common/api-responses.js';
import { ProductQueryDto } from './dto/product-query.dto.js';
import { ProductsService } from './products.service.js';

// What the store shows: no login needed
@ApiTags('products (public)')
@Controller('products')
export class PublicProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  @ApiOperation({ summary: 'Published products' })
  @ApiResponses(200, 400)
  findAll(@Query() query: ProductQueryDto) {
    return this.products.findPublished(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Published product detail' })
  @ApiResponses(200, 400, 404)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.products.findPublishedById(id);
  }
}
