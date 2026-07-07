import { Product } from "src/products/entities/product.entity";
import { User } from "src/users/entities/user.entity";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Cart } from "./cart.entity";
import { Type } from "class-transformer";

@Entity()
export class CartItem {
    @PrimaryGeneratedColumn('uuid')
    id: string

    @ManyToOne(()=>Cart, (cart)=> cart.items, { onDelete: 'CASCADE'})
    @JoinColumn({name:  'cartId'})
    cart: Cart

    @Column()
    cartId: string

    @ManyToOne(()=>Product, { eager: true, onDelete: "CASCADE"})
    @JoinColumn({ name: 'productId'})
    product: Product;

    @Column()
    productId: string


    @Column('int')
    @Type(() => Number)
    quantity: number


    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deletedAt: Date;
}
