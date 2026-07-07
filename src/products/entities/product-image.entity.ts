import { Category } from "src/categories/entities/category.entity";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Product } from "./product.entity";

@Entity()
export class ProductImage {
    @PrimaryGeneratedColumn('uuid')
    id:string

    @Column()
    name: string;

    @Column()
    url: string


    @ManyToOne(()=>Product, (product)=> product.images, {
      onDelete: 'CASCADE'
    })
    @JoinColumn({ name: "productId"})
    product: Product;

    @Column({nullable: true})
    productId: string;
     
    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deletedAt: Date;
}
