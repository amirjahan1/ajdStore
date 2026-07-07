import { Product } from "src/products/entities/product.entity";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity()
export class Category {
    @PrimaryGeneratedColumn('uuid')
    id: string

    @Column({ unique: true})
    name: string

    @ManyToOne(()=> Category, (category)=> category.children, {
        nullable: true,
        onDelete: 'SET NULL'
    })
    @JoinColumn({ name: 'parentId'})
    parent: Category

    @Column({ nullable :true})
    parentId: string

    @OneToMany(()=> Category, (category)=> category.parent)
    children: Category[]

    @OneToMany(()=> Product, (product)=> product.category)
    products:Product[]

    @Column({default :0})
    productCount: string


    @Column({default :0})
    subCategoryCount: string

    
    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deletedAt: Date;
}
