import { User } from "src/users/entities/user.entity";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, OneToMany, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { CartItem } from "./cart.entity-item";

@Entity()
export class Cart {
    @PrimaryGeneratedColumn('uuid')
    id: string

    // id user login
    @OneToOne(()=>User, { nullable: true, onDelete: 'CASCADE'})
    @JoinColumn({
        name: 'userId'
    })
    user: User

    @Column({ nullable: true})
    userId: string

    @OneToMany(()=> CartItem, (item)=> item.cart, { cascade: true})
    items: CartItem[]



    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deletedAt: Date;
}
