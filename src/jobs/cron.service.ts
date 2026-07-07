import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression, Interval, Timeout } from '@nestjs/schedule';

@Injectable()
export class CronService {
  private readonly logger = new Logger(CronService.name);

  // ✅ هر ۱۰ ثانیه یکبار اجرا می‌شود (برای تست)
  @Interval('log-every-10-seconds', 10000)
  handleInterval() {
    this.logger.log('⏰ [Interval] هر ۱۰ ثانیه یکبار اجرا می‌شوم!');
    this.logger.log(`📊 تعداد کاربران آنلاین: ${Math.floor(Math.random() * 100)}`);
  }

  // ✅ هر دقیقه یکبار (Cron Expression)
  @Cron(CronExpression.EVERY_MINUTE)
  handleCronEveryMinute() {
    this.logger.log('⏰ [Cron] هر دقیقه یکبار اجرا می‌شوم!');
  }

  // ✅ هر روز ساعت ۲ شب (گزارش روزانه)
  @Cron('0 2 * * *')
  handleDailyReport() {
    this.logger.log('📈 [Daily Report] در حال تولید گزارش روزانه...');
    this.logger.log('✅ گزارش روزانه با موفقیت ارسال شد!');
  }

  // ✅ هر ۵ ثانیه یکبار (برای تست)
  @Interval(5000)
  checkSystemHealth() {
    this.logger.log('🔍 [Health Check] بررسی سلامت سیستم...');
    this.logger.log(`💾 فضای دیسک: ${Math.floor(Math.random() * 100)}%`);
    this.logger.log(`🧠 مصرف RAM: ${Math.floor(Math.random() * 100)}%`);
  }

  // ✅ فقط یکبار بعد از ۵ ثانیه از شروع برنامه
  @Timeout(5000)
  handleTimeout() {
    this.logger.log('🚀 [Timeout] برنامه آماده است! (۵ ثانیه بعد از شروع)');
  }
}