import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { CanBeOmitted, Trim } from '../../common/validation.js';

export class CreateCategoryDto {
  @ApiProperty({ example: 'Jeans', maxLength: 60 })
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  name: string;

  @ApiPropertyOptional({ default: true })
  @CanBeOmitted()
  @IsBoolean()
  active?: boolean;

  @ApiPropertyOptional({ default: 0, minimum: 0 })
  @CanBeOmitted()
  @IsInt()
  @Min(0)
  @Max(10000)
  displayOrder?: number;
}

export class UpdateCategoryDto {
  @ApiPropertyOptional({ example: 'Jeans', maxLength: 60 })
  @CanBeOmitted()
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  name?: string;

  @ApiPropertyOptional()
  @CanBeOmitted()
  @IsBoolean()
  active?: boolean;

  @ApiPropertyOptional({ minimum: 0 })
  @CanBeOmitted()
  @IsInt()
  @Min(0)
  @Max(10000)
  displayOrder?: number;
}
