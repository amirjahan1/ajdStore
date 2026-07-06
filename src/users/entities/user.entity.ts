import { Entity,Column,PrimaryColumn, 
    CreateDateColumn, UpdateDateColumn, DeleteDateColumn,
    BeforeInsert
 } from "typeorm";
import { v7 as uuidv7 } from "uuid";

export enum UserRole {
    USER = 'user',
    ADMIN = 'ADMIN',
}

@Entity()
export class User {
    @PrimaryColumn({ type: "uuid" })
    id: string;

    @Column({
        nullable:true
    })
    fname: string;

    @Column({
        nullable:true
    })
    lname: string;

    @Column({
        nullable:true,
        type: 'int'
    })
    age: number;


    @Column({
        unique: true,
        nullable:true
    })
    email: string;


    @Column({
        nullable: true
    })
    phoneNumber: string;

    @Column()
    password: string;

    @Column({nullable: true})
    profileImage: string;


    @Column({
        type: "enum",
        enum: UserRole,
        default: UserRole.USER
    })
    role: UserRole;


    @Column({ type: 'varchar', nullable:true})
    resetPasswordToken: string | null;

    @Column({ type:'timestamp', nullable:true})
    resetPasswordExpire: Date | null

    

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deletedAt: Date;


    @BeforeInsert()
    generateUuid() {
        if (!this.id) {
            this.id = uuidv7();
        }
    }
}
