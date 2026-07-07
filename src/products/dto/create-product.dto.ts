import { ApiProperty, ApiConsumes } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

@ApiConsumes('multipart/form-data')
export class CreateProductDto {
  @ApiProperty() @IsNotEmpty() @IsString() name: string;
  @ApiProperty() @IsNotEmpty() @IsString() description: string;
  @ApiProperty() @IsNotEmpty()   price: number;
  @ApiProperty() @IsNotEmpty()  stock: number;
  
  @ApiProperty({ required: false }) @IsOptional() @IsString() categoryId?: string;

  @ApiProperty({ type: 'array', items: { type: 'string', format: 'binary' }, required: false })
  @IsOptional()
  images?: any;
}