import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CheckoutDto } from './dto/checkout.dto';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('Orders / Transactions')
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post('checkout')
  @UseGuards(AuthGuard('jwt')) @ApiBearerAuth() @ApiConsumes('multipart/form-data')
  checkout(@Request() req, @Body() checkoutDto: CheckoutDto) {
    return this.ordersService.checkout(req.user.id, checkoutDto.address);
  }

  @Get()
  @UseGuards(AuthGuard('jwt')) @ApiBearerAuth()
  findAll(@Request() req) {
    return this.ordersService.findAll(req.user.id, req.user.role);
  }

  @Get(':id')
  @UseGuards(AuthGuard('jwt')) @ApiBearerAuth()
  findOne(@Param('id') id: string) {
    return this.ordersService.findOne(id);
  }
}