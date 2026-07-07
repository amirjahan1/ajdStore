import { ApiProperty, ApiConsumes } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

@ApiConsumes('multipart/form-data')
export class CreateCommentDto {
  @ApiProperty() @IsNotEmpty() @IsString() text: string;
  @ApiProperty({ required: false }) @IsOptional() @IsNumber() rate?: number;
  @ApiProperty({ required: false }) @IsOptional() @IsString() productId?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() parentId?: string;
}