import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Comment, CommentStatus } from './entities/comment.entity';
import { CreateCommentDto } from './dto/create-comment.dto';
import { ProductsService } from 'src/products/products.service';
import { UserRole } from 'src/users/entities/user.entity';

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comment) private commentRepo: Repository<Comment>,
    private productsService: ProductsService,
  ) {}

  async create(userId: string, createCommentDto: CreateCommentDto) {
    const result = await this.commentRepo.createQueryBuilder()
      .insert()
      .into(Comment)
      .values({
        text: createCommentDto.text,
        rate: createCommentDto.rate,
        productId: createCommentDto.productId,
        parentId: createCommentDto.parentId,
        userId,
        status: CommentStatus.PENDDING,
      })
      .returning('*')
      .execute();
    return result.generatedMaps[0];
  }

  async findAll(productId?: string) {
    const qb = this.commentRepo.createQueryBuilder('comment')
      .leftJoinAndSelect('comment.user', 'user')
      .leftJoinAndSelect('comment.replies', 'replies')
      .orderBy('comment.createdAt', 'DESC');

    if (productId) {
      qb.where('comment.productId = :productId', { productId });
    }
    return qb.getMany();
  }

  async approve(id: string) {
    const comment = await this.commentRepo.createQueryBuilder('comment')
      .where('comment.id = :id', { id })
      .getOne();

    if (!comment) throw new NotFoundException('Comment not found');
    
    await this.commentRepo.createQueryBuilder()
      .update(Comment)
      .set({ status: CommentStatus.ACCEPT })
      .where('id = :id', { id })
      .execute();

    if (comment.productId && comment.rate) {
      await this.productsService.updateRating(comment.productId, comment.rate, 1);
    }
    return { message: 'Comment approved' };
  }

  async reject(id: string) {
    const comment = await this.commentRepo.createQueryBuilder('comment')
      .where('comment.id = :id', { id })
      .getOne();

    if (!comment) throw new NotFoundException('Comment not found');

    await this.commentRepo.createQueryBuilder()
      .update(Comment)
      .set({ status: CommentStatus.REJECT })
      .where('id = :id', { id })
      .execute();

    return { message: 'Comment rejected' };
  }

  async remove(id: string, user: any) {
    const comment = await this.commentRepo.createQueryBuilder('comment')
      .where('comment.id = :id', { id })
      .getOne();

    if (!comment) throw new NotFoundException('Comment not found');
    
    if (comment.userId !== user.id && user.role !== UserRole.ADMIN) {
      throw new ForbiddenException('فقط می‌توانید کامنت‌های خود را حذف کنید');
    }
    
    if (comment.status === CommentStatus.ACCEPT && comment.productId && comment.rate) {
        await this.productsService.updateRating(comment.productId, -comment.rate, -1);
    }

    await this.commentRepo.createQueryBuilder()
      .delete()
      .from(Comment)
      .where('id = :id', { id })
      .execute();

    return { message: 'Comment deleted' };
  }
}