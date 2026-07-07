import { ApiProperty, ApiConsumes } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

@ApiConsumes('multipart/form-data')
export class CreateCategoryDto {
  @ApiProperty() @IsNotEmpty() @IsString() name: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() parentId?: string | any;
}