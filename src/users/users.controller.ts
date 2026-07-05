import { Body, Controller, Delete, Get, Param, Post, Put, Query } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';


@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post("")
  create(@Body() body: CreateUserDto){
    return this.usersService.create(body)
  }


  @Get()
  findAll(@Query() query){
     
    return this.usersService.finAll()
  }


  @Get(':id')
  findOne(@Param() param: {id:string}){
 
    return this.usersService.finOne(param.id)
  }


  @Put(":id")
  update(@Param() param: {id:string}, @Body() body: {fname:string,lname:string,age:number,email:string,phoneNumber:string}){
    return this.usersService.update(param.id,body.fname,body.lname,body.age,body.email,body.phoneNumber )
  }


  @Delete(":id")
  delete(@Param() param : {id :string}){
    return this.usersService.delete(param.id)
  }
 
}
