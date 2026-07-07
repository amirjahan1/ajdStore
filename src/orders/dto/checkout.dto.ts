import { ApiProperty, ApiConsumes } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

@ApiConsumes('multipart/form-data')
export class CheckoutDto {
  @ApiProperty() @IsNotEmpty() @IsString() address: string;
}