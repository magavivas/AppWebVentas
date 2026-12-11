import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsString,
  IsUUID,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { CanBeOmitted, Trim } from '../../common/validation.js';

export class RegisterImageDto {
  @ApiProperty({ description: 'The `path` returned by /storage/upload-url' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  path: string;

  @ApiPropertyOptional({ maxLength: 200 })
  @CanBeOmitted()
  @Trim()
  @IsString()
  @MaxLength(200)
  altText?: string;
}

export class ImageChangeDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  id: string;

  @ApiPropertyOptional({ maxLength: 200 })
  @CanBeOmitted()
  @Trim()
  @IsString()
  @MaxLength(200)
  altText?: string;

  @ApiPropertyOptional({ description: 'Send true on one image to change it' })
  @CanBeOmitted()
  @IsBoolean()
  isPrimary?: boolean;
}

export class UpdateImagesDto {
  @ApiProperty({
    type: [ImageChangeDto],
    description: 'Every image of the product. Its order is the gallery order.',
  })
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(100)
  @ArrayUnique((image: Partial<ImageChangeDto> | null) => image?.id, {
    message: 'images must not be repeated',
  })
  @ValidateNested({ each: true })
  @Type(() => ImageChangeDto)
  images: ImageChangeDto[];
}
