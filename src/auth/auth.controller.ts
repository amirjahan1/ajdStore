import { Body, Controller, Post, UnauthorizedException } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { ApiBody, ApiOperation, ApiResponse } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import { ForgotPasswordDto } from "src/users/dto/forgot-password.dto";
import { ResetPasswordDto } from "src/users/dto/reset-password.dto";



@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) {}


    @Post('forgot-password')
    @ApiOperation({ summary :"forgot password"})
    forgotPassword(@Body() dto: ForgotPasswordDto){
        return this.authService.forgotPassword(dto.email)
    }
    


    @Post('reset-password')
    @ApiOperation({ summary :"change passowrd"})
    resetPassword(@Body() dto: ResetPasswordDto){
        return this.authService.resetPassword(dto.token, dto.newPassword)
    }
    
    
    @Post('login')
    @Throttle({default : {limit: 3, ttl:60000}})
    @ApiBody({
        description: 'login',
        schema : {
            type: 'object',
            properties : {
                email: { type : 'string', example:'email'},
                password: { type : 'string', example:'password'},
            },
            required: ['email','password']
        }
    })
    @ApiResponse({ status: 201, description: "user created"})
    @ApiResponse({ status: 400, description: "invalid validation"})
    async login(@Body() body: { email: string; password:string}){
        const user = await this.authService.validateUser(body.email, body.password)
        if (!user) {
            throw new UnauthorizedException('ایمیل یا رمز عبور اشتباه است')
        }
        return user
    }
}