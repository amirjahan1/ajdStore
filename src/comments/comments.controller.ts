import { Controller, Get, Post, Body, Param, Delete, Query, UseGuards, Request, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { AuthGuard } from '@nestjs/passport';
import { UserRole } from 'src/users/entities/user.entity';
import { Roles, RolesGuard } from 'src/auth/roles.guard';

@ApiTags('Comments')
@Controller('comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post()
  @UseGuards(AuthGuard('jwt')) @ApiBearerAuth() @ApiConsumes('multipart/form-data')
  create(@Request() req, @Body() createCommentDto: CreateCommentDto) {
    return this.commentsService.create(req.user.id, createCommentDto);
  }

  @Get() findAll(@Query('productId') productId?: string) { return this.commentsService.findAll(productId); }

  @Patch(':id/approve')
  @UseGuards(AuthGuard('jwt'), RolesGuard) @Roles(UserRole.ADMIN) @ApiBearerAuth()
  approve(@Param('id') id: string) { return this.commentsService.approve(id); }

  @Patch(':id/reject')
  @UseGuards(AuthGuard('jwt'), RolesGuard) @Roles(UserRole.ADMIN) @ApiBearerAuth()
  reject(@Param('id') id: string) { return this.commentsService.reject(id); }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt')) @ApiBearerAuth()
  remove(@Param('id') id: string, @Request() req) { return this.commentsService.remove(id, req.user); }
}