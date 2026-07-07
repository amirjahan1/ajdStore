import { 
    Column, 
    CreateDateColumn, 
    DeleteDateColumn, 
    Entity, 
    JoinColumn, 
    ManyToOne, 
    OneToMany, 
    PrimaryGeneratedColumn, 
    UpdateDateColumn 
} from "typeorm";
import { User } from "src/users/entities/user.entity";
import { Product } from "src/products/entities/product.entity";


export enum CommentStatus {
    PENDDING = 'PENDDING',
    ACCEPT = 'ACCEPT',
    REJECT = 'REJECT'
}


@Entity()
export class Comment {
    @PrimaryGeneratedColumn('uuid')
    id:string

    @Column()
    text: string;

    @Column('int',{nullable:true})
    rate: number
 
    @ManyToOne(()=>User, {eager: true, onDelete: 'CASCADE'})
    @JoinColumn({ name: 'userId'})
    user: User

    @Column()
    userId: string


    @ManyToOne(()=>Product,(product)=> product.comments, {
        onDelete: 'CASCADE', 
        nullable: true
    })
    @JoinColumn({name: 'productId'})
    product: Product


    @Column({ nullable: true})
    productId: string

    @ManyToOne(()=> Comment, (comment)=> comment.replies, {
        nullable: true,
        onDelete: 'CASCADE'
    })
    @JoinColumn({ name: 'parentId'})
    parent: Comment

    @Column({ nullable: true})
    parentId: string

    @OneToMany(()=>Comment, (comment)=> comment.parent)
    replies: Comment[];


    
    @Column({
        type: "enum",
        enum: CommentStatus,
        default: CommentStatus.PENDDING
    })
    status: CommentStatus;


    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deletedAt: Date;
}
