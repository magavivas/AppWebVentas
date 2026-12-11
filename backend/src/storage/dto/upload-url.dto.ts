import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsUUID, ValidateIf } from 'class-validator';
import { CanBeOmitted } from '../../common/validation.js';
import { IMAGE_TYPES, type ImageType } from '../image-types.js';

const PURPOSES = ['product', 'home-banner'] as const;

export class UploadUrlDto {
  @ApiPropertyOptional({ enum: PURPOSES, default: 'product' })
  @CanBeOmitted()
  @IsIn(PURPOSES)
  purpose?: (typeof PURPOSES)[number];

  @ApiPropertyOptional({
    format: 'uuid',
    description: 'Required for a product image',
  })
  @ValidateIf((dto: UploadUrlDto) => dto.purpose !== 'home-banner')
  @IsUUID()
  productId?: string;

  @ApiProperty({ enum: IMAGE_TYPES })
  @IsIn(IMAGE_TYPES)
  contentType!: ImageType;
}
