import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminGuard } from '../auth/admin.guard.js';
import { ApiResponses } from '../common/api-responses.js';
import { AdminProductQueryDto } from './dto/product-query.dto.js';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto.js';
import { ChangeStatusDto } from './dto/status.dto.js';
import { ReplaceVariantsDto } from './dto/variants.dto.js';
import { ProductsService } from './products.service.js';

@ApiTags('products (admin)')
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller()
export class AdminProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get('admin/products')
  @ApiOperation({ summary: 'All products, in any status' })
  @ApiResponses(200, 400, 401, 403)
  findAll(@Query() query: AdminProductQueryDto) {
    return this.products.findAll(query);
  }

  @Get('admin/products/:id')
  @ApiOperation({ summary: 'Product detail, in any status' })
  @ApiResponses(200, 400, 401, 403, 404)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.products.findOne(id);
  }

  @Post('products')
  @ApiOperation({ summary: 'Create a product (as DRAFT)' })
  @ApiResponses(201, 400, 401, 403)
  create(@Body() dto: CreateProductDto) {
    return this.products.create(dto);
  }

  @Patch('products/:id')
  @ApiOperation({ summary: 'Edit name, description, color, price or category' })
  @ApiResponses(200, 400, 401, 403, 404, 409)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProductDto,
  ) {
    return this.products.update(id, dto);
  }

  @Patch('products/:id/status')
  @ApiOperation({ summary: 'Publish, hide or archive' })
  @ApiResponses(200, 400, 401, 403, 404, 409)
  changeStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ChangeStatusDto,
  ) {
    return this.products.changeStatus(id, dto);
  }

  @Patch('products/:id/variants')
  @ApiOperation({ summary: 'Replace the list of sizes and stock' })
  @ApiResponses(200, 400, 401, 403, 404, 409)
  replaceVariants(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ReplaceVariantsDto,
  ) {
    return this.products.replaceVariants(id, dto);
  }

  @Delete('products/:id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete a draft' })
  @ApiResponses(204, 400, 401, 403, 404, 409)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.products.remove(id);
  }
}
