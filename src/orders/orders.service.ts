import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Order, OrderStatus } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { CartsService } from 'src/carts/carts.service';
import { Product } from 'src/products/entities/product.entity';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order) private orderRepo: Repository<Order>,
    @InjectRepository(OrderItem) private orderItemRepo: Repository<OrderItem>,
    @InjectRepository(Product) private productRepo: Repository<Product>,
    private cartsService: CartsService,
    private dataSource: DataSource,
  ) {}

  async checkout(userId: string, address: string) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const cart = await this.cartsService.getOrCreateCart(userId);
      if (!cart.items || cart.items.length === 0) throw new BadRequestException('سبد خرید خالی است');

      let totalAmount = 0;
      const orderItemsData: any[] = [];

      for (const item of cart.items) {
        const product = await queryRunner.manager.createQueryBuilder(Product, 'product')
          .where('product.id = :id', { id: item.productId })
          .getOne();

        if (!product) throw new BadRequestException(`محصول یافت نشد`);
        if (product.stock < item.quantity) throw new BadRequestException(`موجودی ${product.name} کافی نیست`);
        
        await queryRunner.manager.createQueryBuilder()
          .update(Product)
          .set({ stock: product.stock - item.quantity })
          .where('id = :id', { id: product.id })
          .execute();

        orderItemsData.push({
          productId: product.id,
          quantity: item.quantity,
          price: product.price,
        });
        totalAmount += Number(product.price) * item.quantity;
      }

      const orderResult = await queryRunner.manager.createQueryBuilder()
        .insert()
        .into(Order)
        .values({
          userId,
          totalAmount,
          status: OrderStatus.PAID,
          address,
        })
        .returning('*')
        .execute();
      
      const savedOrder = orderResult.generatedMaps[0] as Order;

      for (const itemData of orderItemsData) {
        await queryRunner.manager.createQueryBuilder()
          .insert()
          .into(OrderItem)
          .values({
            orderId: savedOrder.id,
            ...itemData,
          })
          .execute();
      }

      await this.cartsService.clearCart(userId);
      await queryRunner.commitTransaction();
      return this.findOne(savedOrder.id);
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(userId?: string, role?: string) {
    const qb = this.orderRepo.createQueryBuilder('order')
      .leftJoinAndSelect('order.items', 'items')
      .leftJoinAndSelect('items.product', 'product')
      .orderBy('order.createdAt', 'DESC');

    if (role !== 'ADMIN' && userId) {
      qb.where('order.userId = :userId', { userId });
    }
    return qb.getMany();
  }

  async findOne(id: string) {
    const order = await this.orderRepo.createQueryBuilder('order')
      .leftJoinAndSelect('order.items', 'items')
      .leftJoinAndSelect('items.product', 'product')
      .leftJoinAndSelect('order.user', 'user')
      .where('order.id = :id', { id })
      .getOne();

    if (!order) throw new NotFoundException('Order not found');
    return order;
  }
}