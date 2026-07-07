import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { ProductImage } from './entities/product-image.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { MinioService } from 'src/Bucket/minio.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private productRepo: Repository<Product>,
    @InjectRepository(ProductImage) private imageRepo: Repository<ProductImage>,
    private minioService: MinioService,
  ) {}

  async create(createProductDto: CreateProductDto, files?: Express.Multer.File[]) {
  const data:any = {
    name: createProductDto.name,
    description: createProductDto.description,
    price: createProductDto.price,
    stock: createProductDto.stock,
    categoryId: createProductDto.categoryId === '' ? null : createProductDto.categoryId,
  };

  const result = await this.productRepo.createQueryBuilder()
    .insert()
    .into(Product)
    .values(data)
    .returning('*')
    .execute();
  
  const savedProduct = result.generatedMaps[0] as Product;

  if (files && files.length > 0) {
    for (const file of files) {
      const key = this.minioService.buildKey('products', savedProduct.id, 'images', `${uuidv4()}-${file.originalname}`);
      await this.minioService.uploadFile(key, file.buffer, file.mimetype);
      
      // دریافت URL کامل MinIO
      const publicUrl = this.minioService.getPublicUrl(key);
      console.log(publicUrl)
      await this.imageRepo.createQueryBuilder()
        .insert()
        .into(ProductImage)
        .values({
          name: file.originalname,
          url: publicUrl, // ذخیره URL کامل
          productId: savedProduct.id,
        })
        .execute();
    }
  }
  
  return this.findOne(savedProduct.id);
}

  async findAll(query: any) {
    const { page = 1, limit = 10, search, categoryId, minPrice, maxPrice, sort } = query;
    
    const qb = this.productRepo.createQueryBuilder('product')
      .leftJoinAndSelect('product.images', 'images')
      .leftJoinAndSelect('product.category', 'category');

    // اعمال فیلترها برای کوئری اصلی
    if (search) qb.andWhere('product.name ILIKE :search OR product.description ILIKE :search', { search: `%${search}%` });
    if (categoryId) qb.andWhere('product.categoryId = :categoryId', { categoryId });
    if (minPrice) qb.andWhere('product.price >= :minPrice', { minPrice });
    if (maxPrice) qb.andWhere('product.price <= :maxPrice', { maxPrice });

    if (sort === 'price_asc') qb.orderBy('product.price', 'ASC');
    else if (sort === 'price_desc') qb.orderBy('product.price', 'DESC');
    else qb.orderBy('product.createdAt', 'DESC');

    // محاسبه تعداد کل رکوردها با همان فیلترها
    const countQb = this.productRepo.createQueryBuilder('product');
    if (search) countQb.andWhere('product.name ILIKE :search OR product.description ILIKE :search', { search: `%${search}%` });
    if (categoryId) countQb.andWhere('product.categoryId = :categoryId', { categoryId });
    if (minPrice) countQb.andWhere('product.price >= :minPrice', { minPrice });
    if (maxPrice) countQb.andWhere('product.price <= :maxPrice', { maxPrice });
    const total = await countQb.getCount();

    const products = await qb.skip((+page - 1) * +limit).take(+limit).getMany();
    return { data: products, total, page: +page, limit: +limit };
  }

  async findOne(id: string) {
    const product = await this.productRepo.createQueryBuilder('product')
      .leftJoinAndSelect('product.images', 'images')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.comments', 'comments')
      .where('product.id = :id', { id })
      .getOne();

    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async update(id: string, updateProductDto: UpdateProductDto, files?: Express.Multer.File[]) {
    const product = await this.findOne(id); 
    
    const updateData: any = {};
    if (updateProductDto.name !== undefined) updateData.name = updateProductDto.name;
    if (updateProductDto.description !== undefined) updateData.description = updateProductDto.description;
    if (updateProductDto.price !== undefined) updateData.price = updateProductDto.price;
    if (updateProductDto.stock !== undefined) updateData.stock = updateProductDto.stock;
    if (updateProductDto.categoryId !== undefined) updateData.categoryId = updateProductDto.categoryId;

    if (Object.keys(updateData).length > 0) {
      await this.productRepo.createQueryBuilder()
        .update(Product)
        .set(updateData)
        .where('id = :id', { id })
        .execute();
    }

    if (files && files.length > 0) {
      for (const file of files) {
        const key = this.minioService.buildKey('products', product.id, 'images', `${uuidv4()}-${file.originalname}`);
        await this.minioService.uploadFile(key, file.buffer, file.mimetype);
        
        await this.imageRepo.createQueryBuilder()
          .insert()
          .into(ProductImage)
          .values({
            name: file.originalname,
            url: key,
            productId: product.id,
          })
          .execute();
      }
    }
    
    return this.findOne(id);
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.productRepo.createQueryBuilder()
      .delete()
      .from(Product)
      .where('id = :id', { id })
      .execute();
      
    return { message: 'Product deleted' };
  }

  // متد برای آپدیت امتیاز و تعداد کامنت محصول
  async updateRating(productId: string, rateChange: number, countChange: number) {
    const product = await this.productRepo.createQueryBuilder('product')
      .where('product.id = :productId', { productId })
      .getOne();
      
    if (!product) return;
    
    let currentSum = parseFloat(product.rateSum) || 0;
    let currentCount = parseInt(product.commentCount) || 0;

    await this.productRepo.createQueryBuilder()
      .update(Product)
      .set({
        rateSum: (currentSum + rateChange).toString(),
        commentCount: (currentCount + countChange).toString(),
      })
      .where('id = :id', { id: productId })
      .execute();
  }
}