export class CreateUserDto {
  fname?: string;
  lname?: string;
  age?: number;
  email?: string;
  phoneNumber?: string;
}



























/*
import { IsOptional, IsString, IsInt, IsEmail, IsPhoneNumber, Min, Max } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger'; // optional, if you use Swagger

export class CreateUserDto {
  @ApiPropertyOptional({ example: 'John' })
  @IsOptional()
  @IsString()
  fname?: string;

  @ApiPropertyOptional({ example: 'Doe' })
  @IsOptional()
  @IsString()
  lname?: string;

  @ApiPropertyOptional({ example: 30 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(150)
  age?: number;

  @ApiPropertyOptional({ example: 'user@example.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ example: '+1234567890' })
  @IsOptional()
  @IsString() // or @IsPhoneNumber() if you install a specific region validator
  phoneNumber?: string;
}

*/