import { Entity,Column,PrimaryColumn, 
    CreateDateColumn, UpdateDateColumn, DeleteDateColumn,
    BeforeInsert
 } from "typeorm";
import { v7 as uuidv7 } from "uuid";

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
