import { Controller,UseInterceptors,Headers, Get, Post, Body, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { CartsService } from './carts.service';
import { AuthGuard } from '@nestjs/passport';
import { AddToCartDto } from './dto/create-cart.dto';
import { FilesInterceptor } from '@nestjs/platform-express';
import { JwtService } from '@nestjs/jwt';

@ApiTags('Carts')
@Controller('carts')
export class CartsController {
  constructor(
    private readonly cartsService: CartsService,
     private jwtService: JwtService
  ) {}

  @Get('my-cart')
  @UseGuards(AuthGuard('jwt')) @ApiBearerAuth()
  getMyCart(@Headers() headers) { 
         const payload = this.jwtService.verify(headers.authorization.split(" ")[1], {
                secret: process.env.JWT_SECRET
            })
    return this.cartsService.getOrCreateCart(payload.sub); 
  }

  @Post('add')
  @UseInterceptors(FilesInterceptor('images'))
  @UseGuards(AuthGuard('jwt')) @ApiBearerAuth() @ApiConsumes('multipart/form-data')
  addItem(@Request() req, @Headers() headers ,  @Body() addToCartDto: AddToCartDto) {
               const payload = this.jwtService.verify(headers.authorization.split(" ")[1], {
                secret: process.env.JWT_SECRET
            })
           
    return this.cartsService.addItem(payload.sub, addToCartDto.productId, addToCartDto.quantity);
  }

  @Delete('item/:itemId')
  @UseGuards(AuthGuard('jwt')) @ApiBearerAuth()
  removeItem(@Request() req, @Param('itemId') itemId: string) {
    return this.cartsService.removeItem(req.user.id, itemId);
  }

  @Delete('clear')
  @UseGuards(AuthGuard('jwt')) @ApiBearerAuth()
  clearCart(@Request() req) { return this.cartsService.clearCart(req.user.id); }
}