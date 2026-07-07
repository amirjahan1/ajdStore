import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsNumberString } from 'class-validator';
import { Type } from 'class-transformer';

export class FindAllProductsDto {
  @ApiPropertyOptional({ 
    description: 'شماره صفحه', 
    default: 1,
    type: Number 
  })
  @IsOptional()
  @Type(() => Number)
 
  page?: number;

  @ApiPropertyOptional({ 
    description: 'تعداد آیتم در هر صفحه', 
    default: 10,
    type: Number 
  })
  @IsOptional()
  @Type(() => Number)
 
  limit?: number;

  @ApiPropertyOptional({ 
    description: 'جستجو در نام و توضیحات محصول',
    example: 'lamp'
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ 
    description: 'فیلتر بر اساس دسته‌بندی',
    example: '55f283ba-d9fd-42d1-82af-f916fbc63e00'
  })
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiPropertyOptional({ 
    description: 'حداقل قیمت',
    example: 5000
  })
  @IsOptional()
  @IsString()
  minPrice?: string;

  @ApiPropertyOptional({ 
    description: 'حداکثر قیمت',
    example: 15000
  })
  @IsOptional()
  @IsString()
  maxPrice?: string;

  @ApiPropertyOptional({ 
    description: 'مرتب‌سازی',
    enum: ['price_asc', 'price_desc', 'newest'],
    example: 'price_asc'
  })
  @IsOptional()
  @IsString()
  sort?: string;
}