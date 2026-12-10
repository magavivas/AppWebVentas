import { Module } from '@nestjs/common';
import { AdminProductsController } from './products.controller.js';
import { ProductsService } from './products.service.js';

@Module({
  controllers: [AdminProductsController],
  providers: [ProductsService],
})
export class ProductsModule {}
