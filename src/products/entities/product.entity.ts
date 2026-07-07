import { Category } from "src/categories/entities/category.entity";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { ProductImage } from "./product-image.entity";
import { Comment } from "./../../comments/entities/comment.entity";

@Entity()
export class Product {
    @PrimaryGeneratedColumn('uuid')
    id:string

    @Column()
    name: string;

    @Column('text')
    description: string

    @Column('decimal', {precision: 10, scale: 4})
    price: number;

    @Column('int', {default: 0})
    stock: number;

    @ManyToOne(()=>Category, (category)=> category.products, {
        nullable: true,
        onDelete: 'SET NULL'
    })
    @JoinColumn({ name: "categoryId"})
    category: Category

    @Column({nullable: true})
    categoryId: string;


    @OneToMany(()=> ProductImage, (image)=> image.product, {
        cascade: true,
    })
    images: ProductImage[]


    @OneToMany(()=>Comment, (comment)=>comment.product)
    comments: Comment[]

    @Column({default: 0})
    commentCount: string

    @Column({default: 0})
    rateSum: string

     
    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deletedAt: Date;
}
