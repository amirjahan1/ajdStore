import { Controller, Get, Post, Body, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { CartsService } from './carts.service';
import { AuthGuard } from '@nestjs/passport';
import { AddToCartDto } from './dto/create-cart.dto';

@ApiTags('Carts')
@Controller('carts')
export class CartsController {
  constructor(private readonly cartsService: CartsService) {}

  @Get('my-cart')
  @UseGuards(AuthGuard('jwt')) @ApiBearerAuth()
  getMyCart(@Request() req) { return this.cartsService.getOrCreateCart(req.user.id); }

  @Post('add')
  @UseGuards(AuthGuard('jwt')) @ApiBearerAuth() @ApiConsumes('multipart/form-data')
  addItem(@Request() req, @Body() addToCartDto: AddToCartDto) {
    return this.cartsService.addItem(req.user.id, addToCartDto.productId, addToCartDto.quantity);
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