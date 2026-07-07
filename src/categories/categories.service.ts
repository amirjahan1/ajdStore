import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(@InjectRepository(Category) private categoryRepo: Repository<Category>) {}

  async create(createCategoryDto: CreateCategoryDto) {
    const result = await this.categoryRepo.createQueryBuilder()
      .insert()
      .into(Category)
      .values(createCategoryDto)
      .returning('*')
      .execute();
    return result.generatedMaps[0];
  }

  async findAll() {
    return this.categoryRepo.createQueryBuilder('category')
      .leftJoinAndSelect('category.children', 'children')
      .leftJoinAndSelect('category.parent', 'parent')
      .where('category.parentId IS NULL')
      .getMany();
  }

  async findOne(id: string) {
    const category = await this.categoryRepo.createQueryBuilder('category')
      .leftJoinAndSelect('category.children', 'children')
      .leftJoinAndSelect('category.products', 'products')
      .where('category.id = :id', { id })
      .getOne();

    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  async update(id: string, updateCategoryDto: UpdateCategoryDto) {
    await this.findOne(id); 
    await this.categoryRepo.createQueryBuilder()
      .update(Category)
      .set(updateCategoryDto)
      .where('id = :id', { id })
      .execute();
    return this.findOne(id);
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.categoryRepo.createQueryBuilder()
      .delete()
      .from(Category)
      .where('id = :id', { id })
      .execute();
    return { message: 'Category deleted' };
  }
}