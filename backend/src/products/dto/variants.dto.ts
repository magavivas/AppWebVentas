import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { Trim } from '../../common/validation.js';

export class VariantDto {
  @ApiProperty({ example: '38', maxLength: 20 })
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  size: string;

  @ApiProperty({ example: 3, minimum: 0 })
  @IsInt()
  @Min(0)
  @Max(100000)
  stock: number;
}

export class ReplaceVariantsDto {
  @ApiProperty({
    type: [VariantDto],
    description: 'The complete list. Its order is the display order.',
  })
  @IsArray()
  @ArrayMaxSize(30)
  // "m" and "M" are the same size
  @ArrayUnique(
    (variant: Partial<VariantDto> | null) =>
      String(variant?.size).toLowerCase(),
    { message: 'sizes must not be repeated' },
  )
  @ValidateNested({ each: true })
  @Type(() => VariantDto)
  variants: VariantDto[];
}
