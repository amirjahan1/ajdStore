import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsInt, IsOptional, IsString, Max, MaxLength, Min } from "class-validator";
import { Type } from 'class-transformer';
export class CreateUserDto {

  @ApiProperty({ example: 'AmirHossein', description: "describe about fname" })
  @IsOptional()
  @IsString({ message: "نام باید صحیح باشد"})
  @MaxLength(50,{message: "مثل ادم اسمتو بنویس"})
  fname?: string;


  @ApiProperty({ example: 'Jahanian', description: "describe about lname" })
  @IsOptional()
  @IsString({ message: "نام خانوادگی باید صحیح باشد"})
  @MaxLength(50,{message: "مثل ادم فامیلی تو بنویس"})
  lname?: string;


  @ApiProperty({ example: 'age', description: "age", type: "number" })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: "سن باید عدد باشد"})
  @Min(0, {message: "سن نمیتوند صفر باشد"})
  @Max(150, {message: "چجوری زنده ای؟!!!!"})
  age?: number;

  @ApiProperty({ example: 'email' })
  @IsOptional()
  @IsEmail({},{message: 'مثل ادم ایمیل تو وارد کن'})
  email?: string;


  @ApiProperty({ example: 'phone number' })
  @IsOptional()
  @IsString({ message: "شماره همراه باید صحیح باشد"})
  phoneNumber?: string;

  @ApiProperty({ example: 'password' })
  @IsString({ message: "رمز باید صحیح باشد"})
  password?: string;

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