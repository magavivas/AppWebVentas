import { Module } from '@nestjs/common';
import { AdminProductsController } from './products.controller.js';
import { ProductsService } from './products.service.js';
import { PublicProductsController } from './public-products.controller.js';

@Module({
  controllers: [AdminProductsController, PublicProductsController],
  providers: [ProductsService],
})
export class ProductsModule {}
