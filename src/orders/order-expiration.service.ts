import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, LessThan } from 'typeorm';
import { Order, OrderStatus } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { Product } from 'src/products/entities/product.entity';

@Injectable()
export class OrderExpirationService {
  private readonly logger = new Logger(OrderExpirationService.name);

  constructor(
    @InjectRepository(Order) private orderRepo: Repository<Order>,
    @InjectRepository(OrderItem) private orderItemRepo: Repository<OrderItem>,
    @InjectRepository(Product) private productRepo: Repository<Product>,
    private dataSource: DataSource,
  ) {}

  // اجرا هر 5 دقیقه
  @Cron(CronExpression.EVERY_5_MINUTES)
  async cancelExpiredOrders() {
    this.logger.log('🔍 بررسی سفارش‌های منقضی شده...');

    // محاسبه زمان 3 ساعت قبل
    const threeHoursAgo = new Date();
    threeHoursAgo.setHours(threeHoursAgo.getHours() - 3);

    try {
      // پیدا کردن سفارش‌های PENDING قدیمی‌تر از 3 ساعت
      const expiredOrders = await this.orderRepo.createQueryBuilder('order')
        .where('order.status = :status', { status: OrderStatus.PENDING })
        .andWhere('order.createdAt < :threeHoursAgo', { threeHoursAgo })
        .getMany();

      if (expiredOrders.length === 0) {
        this.logger.log('✅ هیچ سفارش منقضی شده‌ای یافت نشد');
        return;
      }

      this.logger.log(`⚠️ ${expiredOrders.length} سفارش منقضی شده یافت شد`);

      // پردازش هر سفارش
      for (const order of expiredOrders) {
        await this.cancelOrderAndRestoreStock(order.id);
      }

      this.logger.log('✅ پردازش سفارش‌های منقضی شده کامل شد');
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error('❌ خطا در پردازش سفارش‌های منقضی شده:', message);
    }
  }

  private async cancelOrderAndRestoreStock(orderId: string) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // دریافت آیتم‌های سفارش
      const orderItems = await queryRunner.manager.createQueryBuilder(OrderItem, 'orderItem')
        .where('orderItem.orderId = :orderId', { orderId })
        .getMany();

      if (orderItems.length === 0) {
        this.logger.warn(`⚠️ سفارش ${orderId} هیچ آیتمی ندارد`);
        await queryRunner.commitTransaction();
        return;
      }

      // برگرداندن موجودی هر محصول
      for (const item of orderItems) {
        const product = await queryRunner.manager.createQueryBuilder(Product, 'product')
          .where('product.id = :id', { id: item.productId })
          .getOne();

        if (product) {
          await queryRunner.manager.createQueryBuilder()
            .update(Product)
            .set({ stock: product.stock + item.quantity })
            .where('id = :id', { id: product.id })
            .execute();

          this.logger.log(`♻️ ${item.quantity} واحد به موجودی ${product.name} برگشت`);
        }
      }

      // تغییر وضعیت سفارش به CANCELLED
      await queryRunner.manager.createQueryBuilder()
        .update(Order)
        .set({ status: OrderStatus.CANCELLED })
        .where('id = :id', { id: orderId })
        .execute();

      await queryRunner.commitTransaction();
      this.logger.log(`❌ سفارش ${orderId} لغو و موجودی برگردانده شد`);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`❌ خطا در لغو سفارش ${orderId}:`, message);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}