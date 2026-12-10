import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { ProductStatus } from '../../generated/prisma/client.js';

export class ChangeStatusDto {
  @ApiProperty({
    enum: ProductStatus,
    description: 'PUBLISHED shows it, DRAFT hides it, ARCHIVED retires it',
  })
  @IsEnum(ProductStatus)
  status: ProductStatus;
}
