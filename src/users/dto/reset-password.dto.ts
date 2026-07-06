import { ApiProperty } from "@nestjs/swagger"
import { IsEmail, IsString } from "class-validator"

export class ResetPasswordDto {
    @ApiProperty({example: 'token', description :"user token"})
    @IsString()
    token: string


    @ApiProperty({example: 'token', description :"user token"})
    @IsString()
    newPassword: string
}