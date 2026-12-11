import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, ValidateIf } from 'class-validator';
import { CanBeOmitted, Trim } from '../common/validation.js';

export class UpdateHomeBannerDto {
  @ApiPropertyOptional({ maxLength: 80, example: 'Nueva temporada' })
  @CanBeOmitted()
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  title?: string;

  @ApiPropertyOptional({ maxLength: 40, example: 'Ver colección' })
  @CanBeOmitted()
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  linkText?: string;

  @ApiPropertyOptional({ description: '`all`, `new` or a category slug' })
  @CanBeOmitted()
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  linkTarget?: string;

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    description:
      'The `path` returned by /storage/upload-url. null removes the picture.',
  })
  @ValidateIf((_object, value) => value !== undefined && value !== null)
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  imagePath?: string | null;

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    description:
      'The picture framed for phones: the `path` returned by /storage/upload-url. null removes it.',
  })
  @ValidateIf((_object, value) => value !== undefined && value !== null)
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  mobileImagePath?: string | null;
}
