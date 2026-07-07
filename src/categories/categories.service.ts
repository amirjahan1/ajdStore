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
    const parentId = createCategoryDto.parentId.length > 1    ? createCategoryDto.parentId : null
    const result = await this.categoryRepo.createQueryBuilder()
    .insert()
    .into(Category)
    .values([
        { name: createCategoryDto.name,  parentId: parentId  },
    ])
    .execute()
        console.log(result)
    return result.generatedMaps[0];
  }


  

async findAll() {
  const result = await this.categoryRepo.query(`
    WITH RECURSIVE category_tree AS (
      -- دسته‌بندی‌های اصلی (والد)
      SELECT 
        id, 
        name, 
        "parentId", 
        "productCount", 
        "subCategoryCount", 
        "createdAt", 
        "updatedAt", 
        "deletedAt",
        0 as depth,
        ARRAY[id] as path
      FROM category
      WHERE "parentId" IS NULL AND "deletedAt" IS NULL
      
      UNION ALL
      
      -- دسته‌بندی‌های فرزند (زیرمجموعه)
      SELECT 
        c.id, 
        c.name, 
        c."parentId", 
        c."productCount", 
        c."subCategoryCount", 
        c."createdAt", 
        c."updatedAt", 
        c."deletedAt",
        ct.depth + 1,
        ct.path || c.id
      FROM category c
      INNER JOIN category_tree ct ON c."parentId" = ct.id
      WHERE c."deletedAt" IS NULL
    )
    SELECT * FROM category_tree
    ORDER BY path
  `);
  
  // تبدیل آرایه تخت به ساختار درختی
  return this.buildCategoryTree(result);
}

private buildCategoryTree(categories: any[]) {
  const categoryMap = new Map<string, any>();
  const rootCategories: any[] = [];
  
  // ایجاد Map از تمام دسته‌بندی‌ها با فیلد children
  categories.forEach(cat => {
    categoryMap.set(cat.id, {
      id: cat.id,
      name: cat.name,
      parentId: cat.parentId,
      productCount: cat.productCount,
      subCategoryCount: cat.subCategoryCount,
      createdAt: cat.createdAt,
      updatedAt: cat.updatedAt,
      deletedAt: cat.deletedAt,
      children: []
    });
  });
  
  // ساختار درختی را می‌سازیم
  categories.forEach(cat => {
    const category = categoryMap.get(cat.id);
    
    if (cat.parentId === null) {
      // دسته‌بندی اصلی
      rootCategories.push(category);
    } else {
      // اضافه کردن به والد
      const parent = categoryMap.get(cat.parentId);
      if (parent) {
        parent.children.push(category);
      }
    }
  });
  
  return rootCategories;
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