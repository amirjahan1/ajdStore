import { Processor, Process } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import type { Job } from 'bull'; // تغییر به import type

@Processor('email-queue')
export class EmailProcessor {
  private readonly logger = new Logger(EmailProcessor.name);

  @Process('send-welcome-email')
  async handleWelcomeEmail(job: Job<{ email: string; name: string }>) {
    this.logger.log('📧 شروع پردازش ایمیل خوش‌آمدگویی...');
    this.logger.log(`📋 اطلاعات Job: ${JSON.stringify(job.data)}`);
    
    // شبیه‌سازی ارسال ایمیل (۳ ثانیه طول می‌کشد)
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    this.logger.log(`✅ ایمیل به ${job.data.email} ارسال شد!`);
    return { success: true, email: job.data.email };
  }

  @Process('send-order-confirmation')
  async handleOrderConfirmation(job: Job<{ orderId: string; email: string }>) {
    this.logger.log('📦 شروع پردازش ایمیل تایید سفارش...');
    this.logger.log(`📋 Order ID: ${job.data.orderId}`);
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    this.logger.log(`✅ ایمیل تایید سفارش ${job.data.orderId} ارسال شد!`);
    return { success: true };
  }
}