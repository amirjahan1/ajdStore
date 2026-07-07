import { ApiProperty, ApiConsumes } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

@ApiConsumes('multipart/form-data')
export class AddToCartDto {
  @ApiProperty() @IsNotEmpty() @IsString() productId: string;
  @ApiProperty() @IsNotEmpty() @IsNumber() quantity: number;
}