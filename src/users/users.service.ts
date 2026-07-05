import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity'
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) 
    private userRepository: Repository<User>,
  ){}

  create(dto: CreateUserDto ):any{
    const user = this.userRepository.create(dto)
    return this.userRepository.save(user)
  }


  finAll(): Promise<User[]> {
    return this.userRepository.find()
  }


  finOne(id:string): Promise<User|null> {
    return this.userRepository.findOne({
      where : {
        id:id
      }
    })
  }


  update(id:string,fname:string,lname:string,age:number,email:string,phoneNumber:string): Promise<User|any>{
 
    const user:any = this.userRepository.findOne({
      where : {
        id:id
      }
    })
    

    if(user){
      user.id = id;
      user.fname = fname;
      user.lname = lname;
      user.age = age;
      user.email = email;
      user.phoneNumber = phoneNumber;

     return this.userRepository.save(user)
    }
   
      throw new HttpException(`user with id: ${id}  notFound`,HttpStatus.NOT_FOUND)
  }


  delete(id:string){
    return this.userRepository.delete(id)
  }

}
