import { Module } from '@nestjs/common';
import { StorageModule } from '../storage/storage.module.js';
import { ProductImagesController } from './product-images.controller.js';
import { ProductImagesService } from './product-images.service.js';
import { StorageImagesController } from './storage-images.controller.js';
import { AdminProductsController } from './products.controller.js';
import { ProductsService } from './products.service.js';
import { PublicProductsController } from './public-products.controller.js';

@Module({
  imports: [StorageModule],
  controllers: [
    AdminProductsController,
    ProductImagesController,
    PublicProductsController,
    StorageImagesController,
  ],
  providers: [ProductsService, ProductImagesService],
})
export class ProductsModule {}
