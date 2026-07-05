import { Body, Controller, Delete, ForbiddenException, Get, HttpException, HttpStatus, Param, Post, Put, Query, Request, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { Roles, RolesGuard } from 'src/auth/roles.guard';
import { UserRole } from './entities/user.entity';
import { UpdateUserDto } from './dto/update-user.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { join } from 'path';
import * as fs from 'fs'
import sharp from 'sharp';
import { Multer } from 'multer';
 


@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post("")
  create(@Body() body: CreateUserDto){
    return this.usersService.create(body)
  }


  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  findAll(@Query() query){
    return this.usersService.finAll()
  }



  
  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findOne(@Param() param: {id:string},@Request() req){
    if(req.user.role !== UserRole.ADMIN && req.user.userId !== param.id) {
      throw new ForbiddenException('you have not permission')
    }
    return this.usersService.finOne(param.id)
  }


  @Put(":id")
  @UseGuards(JwtAuthGuard)
  update(
    @Param() param: {id:string},
    @Body() body: UpdateUserDto,
    @Request() req
  ){
     if(req.user.role !== UserRole.ADMIN && req.user.userId !== param.id) {
      throw new ForbiddenException('you have not permission')
    }
    return this.usersService.update(param.id,body )
  }


  @Delete(":id")
  delete(@Param() param : {id :string}){
    return this.usersService.delete(param.id)
  }

  @Post(":id/profile-image")
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file'))
  async uploadProfileImage(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Request() req,
  ){
      if(req.user.role !== UserRole.ADMIN && req.user.userId !== id) {
      throw new ForbiddenException('you have not permission')
    }

 

    if(!file){
      throw new HttpException('file not send', HttpStatus.BAD_REQUEST)
    }

    const uploadDir = join(
      __dirname,
      '..',
      '..',
      'uploads',
      'users',
      id,
      'profile'
    );
    fs.mkdirSync(uploadDir, {recursive: true})

    const orginalPath = join(uploadDir, `original-${file.originalname}`)
    fs.writeFileSync(orginalPath, file.buffer)

    const resizedFilename = `resized-${Date.now()}.jpg`
    const resizePath = join(uploadDir, resizedFilename)
    await sharp(file.buffer)
    .resize(300,300)
    .jpeg({ quality: 80})
    .toFile(resizePath)


    fs.unlinkSync(orginalPath)

    const relativePath = `uploads/users/${id}/profile/${resizedFilename}`;
    await this.usersService.updateProfileImage(id, relativePath)
    return {
      message : "upload profile successfully",
      path: relativePath
    }
  }
 
}
