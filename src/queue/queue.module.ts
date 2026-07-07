import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { EmailProcessor } from './email.processor';
import { EmailService } from './email.service';
import { QueueController } from './queue.controller'; // 👈 اضافه شد

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'email-queue',
    }),
  ],
  controllers: [QueueController], // 👈 اضافه شد
  providers: [EmailProcessor, EmailService],
  exports: [EmailService],
})
export class QueueModule {}