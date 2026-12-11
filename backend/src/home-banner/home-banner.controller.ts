import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminGuard } from '../auth/admin.guard.js';
import { ApiResponses } from '../common/api-responses.js';
import { UpdateHomeBannerDto } from './home-banner.dto.js';
import { HomeBannerService } from './home-banner.service.js';

@ApiTags('home banner')
@Controller('home-banner')
export class HomeBannerController {
  constructor(private readonly banner: HomeBannerService) {}

  @Get()
  @ApiOperation({ summary: 'Home picture, title and link (public)' })
  find() {
    return this.banner.find();
  }

  @Patch()
  @UseGuards(AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Edit the banner and replace its picture' })
  @ApiResponses(200, 400, 401, 403)
  update(@Body() dto: UpdateHomeBannerDto) {
    return this.banner.update(dto);
  }
}
