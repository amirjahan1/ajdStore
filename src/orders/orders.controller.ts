import { Controller,Headers, Get, Post,UseInterceptors, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CheckoutDto } from './dto/checkout.dto';
import { AuthGuard } from '@nestjs/passport';
import { FilesInterceptor } from '@nestjs/platform-express';
import { JwtService } from '@nestjs/jwt';

@ApiTags('Orders / Transactions')
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService,

      private jwtService: JwtService
  ) {}

  @Post('checkout')
  @UseInterceptors(FilesInterceptor('images'))
  @UseGuards(AuthGuard('jwt')) @ApiBearerAuth() @ApiConsumes('multipart/form-data')
  checkout(@Headers() headers, @Body() checkoutDto: CheckoutDto) {
     const payload = this.jwtService.verify(headers.authorization.split(" ")[1], {
                secret: process.env.JWT_SECRET
            })
    return this.ordersService.checkout(payload.sub, checkoutDto.address);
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