import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cart } from './entities/cart.entity';
import { CartItem } from './entities/cart.entity-item';
import { ProductsService } from 'src/products/products.service';

@Injectable()
export class CartsService {
  constructor(
    @InjectRepository(Cart) private cartRepo: Repository<Cart>,
    @InjectRepository(CartItem) private cartItemRepo: Repository<CartItem>,
    private productsService: ProductsService,
  ) {}

  async getOrCreateCart(userId: string) {
 
    let cart = await this.cartRepo.createQueryBuilder('cart')
      .leftJoinAndSelect('cart.items', 'items')
      .leftJoinAndSelect('items.product', 'product')
      .where('cart.userId = :userId', { userId })
      .getOne();

      

    if (!cart) {
      const result = await this.cartRepo.createQueryBuilder()
        .insert()
        .into(Cart)
        .values({ userId })
        .returning('*')
        .execute();
      cart = result.generatedMaps[0] as Cart;
      cart.items = [];
    }
    return cart;
  }

  async addItem(userId: string, productId: string, quantit: number) {
 
    const quantity = Number(quantit)
    const cart = await this.getOrCreateCart(userId);
    await this.productsService.findOne(productId);

    let item = cart.items.find(i => i.productId === productId);
    if (item) {
      await this.cartItemRepo.createQueryBuilder()
        .update(CartItem)
        .set({ quantity: item.quantity + quantity })
        .where('id = :id', { id: item.id })
        .execute();
    } else {
      await this.cartItemRepo.createQueryBuilder()
        .insert()
        .into(CartItem)
        .values({
          cartId: cart.id,
          productId,
          quantity,
        })
        .execute();
    }
    return this.getOrCreateCart(userId);
  }

  async removeItem(userId: string, itemId: string) {
    const cart = await this.getOrCreateCart(userId);
    const item = cart.items.find(i => i.id === itemId);
    if (!item) throw new NotFoundException('Item not in cart');
    
    await this.cartItemRepo.createQueryBuilder()
      .delete()
      .from(CartItem)
      .where('id = :id', { id: itemId })
      .execute();
      
    return this.getOrCreateCart(userId);
  }

  async clearCart(userId: string) {
    const cart = await this.getOrCreateCart(userId);
    if (cart.items && cart.items.length > 0) {
      const itemIds = cart.items.map(i => i.id);
      await this.cartItemRepo.createQueryBuilder()
        .delete()
        .from(CartItem)
        .whereInIds(itemIds)
        .execute();
    }
    return this.getOrCreateCart(userId);
  }
}