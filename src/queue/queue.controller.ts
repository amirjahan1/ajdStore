import { Controller, Get, Post, Body } from '@nestjs/common';
import { EmailService } from './email.service';

@Controller('queue')
export class QueueController {
  constructor(private readonly emailService: EmailService) {}

  @Post('send-email')
  async sendEmail(@Body() body: { email: string; name: string }) {
    console.log(`📨 درخواست ارسال ایمیل به ${body.email}`);
    return this.emailService.sendWelcomeEmail(body.email, body.name);
  }

  @Get('stats')
  async getStats() {
    return this.emailService.getQueueStats();
  }
}