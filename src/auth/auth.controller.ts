import { Body, Controller, Post, UnauthorizedException } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { ApiBody, ApiOperation, ApiResponse } from "@nestjs/swagger";



@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) {}

    @Post('login')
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