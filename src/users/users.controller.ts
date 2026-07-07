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
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { MinioService } from 'src/Bucket/minio.service';
 

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly minioService: MinioService
  
  ) {}

  @Post("")
  @ApiOperation({summary: "ساخت کاربر"})
  @ApiResponse({ status: 201, description: "user created"})
  @ApiResponse({ status: 400, description: "invalid validation"})
  create(@Body() body: CreateUserDto){
    console.log(body)
    return this.usersService.create(body)
  }


  @Get()
  @ApiOperation({summary: " get all user  "})
  @ApiResponse({ status: 201, description: "user created"})
  @ApiResponse({ status: 400, description: "invalid validation"})
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  findAll(@Query() query){
    return this.usersService.finAll()
  }


  @Get()
  @ApiOperation({summary: " get all user  "})
  @ApiResponse({ status: 201, description: "user created"})
  @ApiResponse({ status: 400, description: "invalid validation"})
  findBName(@Query() query){
    return this.usersService.findByName(query.name)
  }



  
  @Get(':id')
  @ApiOperation({summary: " get one user  "})
  @ApiResponse({ status: 201, description: "user created"})
  @ApiResponse({ status: 400, description: "invalid validation"})
  @UseGuards(JwtAuthGuard)
  findOne(@Param() param: {id:string},@Request() req){
    if(req.user.role !== UserRole.ADMIN && req.user.userId !== param.id) {
      throw new ForbiddenException('you have not permission')
    }
    return this.usersService.finOne(param.id)
  }


  @Put(":id")
  @ApiOperation({summary: "update user"})
  @ApiResponse({ status: 201, description: "user created"})
  @ApiResponse({ status: 400, description: "invalid validation"})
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
  @ApiOperation({summary: "delete user"})
  @ApiResponse({ status: 201, description: "user created"})
  @ApiResponse({ status: 400, description: "invalid validation"})
  delete(@Param() param : {id :string}){
    return this.usersService.delete(param.id)
  }



  @Post(":id/profile-image")
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description : "upload profile",
    schema : {
      type: 'object',
      properties : {
        file : {
          type:  'string',
          format: 'binary'
        },
      },
      required: ['file']
    }
  })
  @ApiBearerAuth()
  @ApiResponse({ status: 201, description: "user created"})
  @ApiResponse({ status: 400, description: "invalid validation"})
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

    const resizedBuffer = await sharp(file.buffer)
    .resize(300, 300)
    .jpeg({ quality: 80 })
    .toBuffer();

    
    const filename = `resized-${Date.now()}.jpg`;
    const key = this.minioService.buildKey('users', id, 'profile', filename);
    await this.minioService.uploadFile(key, resizedBuffer, 'image/jpeg');


      const relativePath = `uploads/${key}`;
    await this.usersService.updateProfileImage(id, relativePath)
    return {
      message : "upload profile successfully",
      path: relativePath
    }
  }
 
}
