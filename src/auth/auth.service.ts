import { BadRequestException, HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { UsersService } from "src/users/users.service";
import * as bcrypt from 'bcrypt'
import { InjectRepository } from "@nestjs/typeorm";
import { User } from "src/users/entities/user.entity";
import { Repository } from 'typeorm';
import { MailerService } from "@nestjs-modules/mailer";


@Injectable()
export class AuthService{
    constructor(
        private userService: UsersService,
        private jwtService: JwtService,
        @InjectRepository(User) 
        private userRepository: Repository<User>,
        private readonly mailService: MailerService
    ) {}


    async validateUser(email: string, pass: string): Promise<any> {
        const user = await this.userService.finByEmail(email)
        if ( user && (await bcrypt.compare(pass, user.password))){
            const { password , ...result} = user
       
            return await this.login(result)
        }
        return null
    }


    async login(user: any) {
        const payload = {
            email: user.email,
            sub: user.id,
            role: user.role
        }
        return {
           access_token: this.jwtService.sign(payload)
        }
    }


    async forgotPassword(email:string) {
        const user = await this.userService.finByEmail(email)

        if (!user) {
            throw new HttpException('user not found', HttpStatus.NOT_FOUND)
        }
 
        const payload = { sub: user.id}
        const token = await this.jwtService.sign(payload, {
         secret: process.env.JWT_RESET_SECRET,
         expiresIn: (process.env.JWT_RESET_EXPIREIN || '15m') as any,
        });


        user.resetPasswordToken = token;
        user.resetPasswordExpire = new Date(Date.now() + 15 * 60 * 1000)
        await this.userRepository.save(user)


        const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${token}`

        await this.mailService.sendMail({
            to: user.email,
            subject: "reset password",
            template: 'forgot-password',
            context: {
                userName: user.fname || "user",
                resetLink,
                expiresIn: '15 minutes'
            }
        })

        return { message: 'email send successfully'}
    }


    async resetPassword(token: string, newPassword: string){
        let payload: { sub: string}
        try{
            payload = this.jwtService.verify(token, {
                secret: process.env.JWT_RESET_SECRET
            })
        } catch (error) {
            throw new BadRequestException(' token expire')
        }

        const user = await this.userRepository.findOne({
            where: { id : payload.sub }
        })

        if(!user){
            throw new BadRequestException('user not found')
        }

        if(user.resetPasswordToken !== token) {
            throw new BadRequestException('this token used before')
        }

        const hashPassword = await this.userService.hashPassword(newPassword)
        user.password = hashPassword;

        user.resetPasswordToken = null;
        user.resetPasswordExpire = null;
        await this.userRepository.save(user)


        return { message: 'the password change sucessfully'}


    }
}