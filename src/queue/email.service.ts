import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import type { Queue } from 'bull'; // تغییر به import type

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(@InjectQueue('email-queue') private readonly emailQueue: Queue) {}

  async sendWelcomeEmail(email: string, name: string) {
    this.logger.log(`📤 افزودن ایمیل ${email} به صف...`);
    
    const job = await this.emailQueue.add('send-welcome-email', {
      email,
      name,
    }, {
      attempts: 3, // ۳ بار تلاش در صورت خطا
      backoff: 5000, // ۵ ثانیه بین هر تلاش
    });

    this.logger.log(`✅ Job با ID ${job.id} به صف اضافه شد!`);
    return { jobId: job.id, message: 'ایمیل در صف پردازش قرار گرفت' };
  }

  async sendOrderConfirmation(orderId: string, email: string) {
    this.logger.log(`📤 افزودن تایید سفارش ${orderId} به صف...`);
    
    const job = await this.emailQueue.add('send-order-confirmation', {
      orderId,
      email,
    });

    this.logger.log(`✅ Job با ID ${job.id} به صف اضافه شد!`);
    return { jobId: job.id };
  }

  async getQueueStats() {
    const waiting = await this.emailQueue.getWaitingCount();
    const active = await this.emailQueue.getActiveCount();
    const completed = await this.emailQueue.getCompletedCount();
    const failed = await this.emailQueue.getFailedCount();

    return { waiting, active, completed, failed };
  }
}