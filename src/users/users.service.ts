import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from './entities/user.entity'
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcrypt'
@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) 
    private userRepository: Repository<User>,
  ){}

   async hashPassword(password: string | undefined | any): Promise<string> {
    const saltRounds = 10;
    return bcrypt.hash(password,saltRounds)
  }

  async create(dto: CreateUserDto): Promise<User> {
    
  
    const hashedPassword = await this.hashPassword(dto.password);
    const Role = UserRole.USER;
    
    // ۱. ساخت آبجکت در حافظه (هنوز در دیتابیس نیست)
    const user = this.userRepository.create({
      ...dto,
      password: hashedPassword,
      role: Role
    });
    
     
    
    // ۲. ذخیره کردن در دیتابیس (اینجا کوئری INSERT اجرا میشه و id پر میشه)
    const savedUser = await this.userRepository.save(user);
    
 
    
    // ۳. برگرداندن اطلاعاتی که از دیتابیس گرفتیم (شامل id و createdAt)
    return savedUser;
  }

  finAll(): Promise<User[]> {
    return this.userRepository.createQueryBuilder('user')
    .getMany();
  }

  finByEmail(email:string): Promise<User|null> {
    return this.userRepository.createQueryBuilder('user')
    .where("email = :email", { email: email})
    .getOne()
  }

  finOne(id:string): Promise<User|null> {

    // const result = await this.userRepository
    // .createQueryBuilder()
    // .update(User)
    // .set({ fname: 'Ali', lname: 'Rezaei' })
    // .where('id = :uuid', { uuid: id })
    // .execute();


    // if( 1 > 2 && 3 > 4) {}
     // if( 1 > 2 || 3 > 4) {}
    // const result = await this.userRepository
    // .createQueryBuilder()
    // .update(User)
    // .set({ phoneNumber: '+989123456789' })
    // .where('id = :id', { id })
    // .andWhere('age > :minAge', { minAge: 18 })
    // .orWhere('age > :minAge', { minAge: 18 })
    // .execute();

    return this.userRepository.createQueryBuilder('user')
    .where('user.id = :id', {id: id})
    .getOne();
  }


  async update(id:string,dto: UpdateUserDto): Promise<User|any>{
    if(dto.password) {
      dto.password = await this.hashPassword(dto.password)
    }

    const result = await this.userRepository
    .createQueryBuilder()
    .update(User)
    .set(dto)
    .where('id = :uuid', { uuid : id})
    .execute()

    if (result.affected === 0) {
      throw new HttpException(
        `کاربر با  ای دی : ${id} یافت نشد`, HttpStatus.NOT_FOUND
      )
    }

    return {message: 'بروزرسانی موفق شد'}
  }

  findByName(name:string){
      return this.userRepository
      .createQueryBuilder('user')  
      .where('user.fname LIKE :name', { name: `%${name}%` })
      .orWhere('user.lname LIKE :name', { name: `%${name}%` })
      .getMany();

  }



  async updateProfileImage(id: string, imagePath: string): Promise<void> {
    await this.userRepository
    .createQueryBuilder()
    .update(User)
    .set({ profileImage: imagePath})
    .where('id = :id', {id:id})
    .execute();
  }

  async delete(id:string){
    // DELETE FROM "user" WHERE "id" = :id;
    
    // const result = await this.userRepository.delete(id);

    // const result = await this.userRepository.delete({ email: 'test@example.com' });


    // const result = await this.userRepository
    // .createQueryBuilder()
    // .delete()
    // .from(User)
    // .where('id = :id', { id })
    // .orWhere('email = :email', { email: 'other@example.com' })
    // .execute();


    // const result = await this.userRepository
    // .createQueryBuilder()
    // .delete()
    // .from(User)
    // .where('id IN (:...ids)', { ids: ['id1', 'id2', 'id3'] })
    // .execute();


    // const result = await this.userRepository
    // .createQueryBuilder()
    // .delete()
    // .from(User)
    // .where('age > (SELECT AVG(age) FROM user)', )
    // .execute();


    // const result = await this.userRepository.softDelete(id);

    // const result = await this.userRepository.softDelete({ email: 'x@y.com' });

    // await this.userRepository.restore(id);


    // فقط در MySQL امکان DELETE ... LIMIT وجود دارد
    // const result = await this.userRepository
    //   .createQueryBuilder()
    //   .delete()
    //   .from(User)
    //   .where('age < :age', { age: 10 })
    //   .orderBy('createdAt', 'ASC')
    //   .limit(5)
    //   .execute();


     const result = await this.userRepository
     .createQueryBuilder()
     .delete()
     .from(User)
     .where('id = :id', {id})
     .execute();

     if (result.affected === 0) {
      throw new HttpException(
        `کاربر با  ای دی : ${id} یافت نشد`, HttpStatus.NOT_FOUND
      )
    }

    return {message: "کاربر نابود شد"}
  }

}
