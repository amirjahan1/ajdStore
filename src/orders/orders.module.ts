import { Module } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { CartsModule } from 'src/carts/carts.module';
import { Product } from 'src/products/entities/product.entity'; // اضافه کردن Product برای آپدیت موجودی
import { JwtService } from '@nestjs/jwt';
import { OrderExpirationService } from './order-expiration.service';

@Module({
  imports: [TypeOrmModule.forFeature([Order, OrderItem, Product]), CartsModule],
  controllers: [OrdersController],
  providers: [OrdersService,JwtService,OrderExpirationService],
})
export class OrdersModule {}