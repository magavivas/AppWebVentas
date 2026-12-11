import { Module } from '@nestjs/common';
import { StorageModule } from '../storage/storage.module.js';
import { HomeBannerController } from './home-banner.controller.js';
import { HomeBannerService } from './home-banner.service.js';

@Module({
  imports: [StorageModule],
  controllers: [HomeBannerController],
  providers: [HomeBannerService],
})
export class HomeBannerModule {}
