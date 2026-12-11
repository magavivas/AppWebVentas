import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { CanBeOmitted, Trim } from '../../common/validation.js';

// Below the limit of the database integer column
const MAX_PRICE = 2_000_000_000;

export class CreateProductDto {
  @ApiProperty({ example: 'Jean Mom Azul', maxLength: 120 })
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name: string;

  @ApiPropertyOptional({ maxLength: 2000 })
  @CanBeOmitted()
  @Trim()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @ApiPropertyOptional({ example: 'Celeste', maxLength: 40 })
  @CanBeOmitted()
  @Trim()
  @IsString()
  @MaxLength(40)
  color?: string;

  @ApiProperty({ example: 2500000, description: 'Cents: 2500000 = $ 25.000' })
  @IsInt()
  @Min(0)
  @Max(MAX_PRICE)
  price: number;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  categoryId: string;
}

export class UpdateProductDto {
  @ApiPropertyOptional({ maxLength: 120 })
  @CanBeOmitted()
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name?: string;

  @ApiPropertyOptional({ maxLength: 2000 })
  @CanBeOmitted()
  @Trim()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @ApiPropertyOptional({ maxLength: 40, description: 'Empty removes it' })
  @CanBeOmitted()
  @Trim()
  @IsString()
  @MaxLength(40)
  color?: string;

  @ApiPropertyOptional({ description: 'Cents' })
  @CanBeOmitted()
  @IsInt()
  @Min(0)
  @Max(MAX_PRICE)
  price?: number;

  @ApiPropertyOptional({ format: 'uuid' })
  @CanBeOmitted()
  @IsUUID()
  categoryId?: string;
}
