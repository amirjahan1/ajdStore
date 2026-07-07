import { ApiProperty, ApiConsumes } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

@ApiConsumes('multipart/form-data')
export class AddToCartDto {
  @ApiProperty() @IsNotEmpty() @IsString() productId: string;
  @ApiProperty() @IsNotEmpty() @IsNumber() @Type(() => Number) quantity: number;
}