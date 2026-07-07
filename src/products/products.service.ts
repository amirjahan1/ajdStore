import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { Product } from './entities/product.entity';
import { ProductImage } from './entities/product-image.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { MinioService } from 'src/Bucket/minio.service';
import { ProductsElasticService } from 'src/elasticsearch/products-elastic.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private productRepo: Repository<Product>,
    @InjectRepository(ProductImage) private imageRepo: Repository<ProductImage>,
    private minioService: MinioService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    private productsElasticService: ProductsElasticService,
  ) {}

  async create(createProductDto: CreateProductDto, files?: Express.Multer.File[]) {
    const data: any = {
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
        
        const publicUrl = this.minioService.getPublicUrl(key);
        await this.imageRepo.createQueryBuilder()
          .insert()
          .into(ProductImage)
          .values({
            name: file.originalname,
            url: publicUrl,
            productId: savedProduct.id,
          })
          .execute();
      }
    }

    // ایندکس در Elasticsearch
    const fullProduct = await this.findOne(savedProduct.id);
    await this.productsElasticService.indexProduct(fullProduct as Product);

    await this.invalidateProductsCache();
    return fullProduct;
  }

  async findAll(query: any) {
    const cacheKey = this.buildFindAllCacheKey(query);
    
    const cachedData = await this.cacheManager.get(cacheKey);
    if (cachedData) {
      console.log(`[CACHE HIT] ${cacheKey}`);
      return cachedData;
    }
    
    console.log(`[CACHE MISS] ${cacheKey}`);

    // استفاده از Elasticsearch برای سرچ
    const elasticResult = await this.productsElasticService.searchProducts(query);
    
    if (elasticResult && elasticResult.data.length > 0) {
      console.log(`[ELASTICSEARCH HIT] Found ${elasticResult.total} products`);
      
      // دریافت جزئیات کامل از دیتابیس
      const productIds = elasticResult.data.map((p: any) => p.id);
      const products = await this.productRepo.createQueryBuilder('product')
        .leftJoinAndSelect('product.images', 'images')
        .leftJoinAndSelect('product.category', 'category')
        .where('product.id IN (:...ids)', { ids: productIds })
        .getMany();

      // مرتب‌سازی بر اساس ترتیب Elasticsearch
      const sortedProducts = productIds.map((id: string) => 
        products.find(p => p.id === id)
      ).filter(Boolean);

      const result = {
        data: sortedProducts,
        total: elasticResult.total,
        page: elasticResult.page,
        limit: elasticResult.limit,
      };

      await this.cacheManager.set(cacheKey, result, 60000);
      return result;
    }

    // Fallback به PostgreSQL اگر Elasticsearch جواب نداد
    console.log(`[POSTGRESQL FALLBACK]`);
    const { page = 1, limit = 10, search, categoryId, minPrice, maxPrice, sort } = query;
    
    const qb = this.productRepo.createQueryBuilder('product')
      .leftJoinAndSelect('product.images', 'images')
      .leftJoinAndSelect('product.category', 'category');

    if (search) qb.andWhere('product.name ILIKE :search OR product.description ILIKE :search', { search: `%${search}%` });
    if (categoryId) qb.andWhere('product.categoryId = :categoryId', { categoryId });
    if (minPrice) qb.andWhere('product.price >= :minPrice', { minPrice });
    if (maxPrice) qb.andWhere('product.price <= :maxPrice', { maxPrice });

    if (sort === 'price_asc') qb.orderBy('product.price', 'ASC');
    else if (sort === 'price_desc') qb.orderBy('product.price', 'DESC');
    else qb.orderBy('product.createdAt', 'DESC');

    const countQb = this.productRepo.createQueryBuilder('product');
    if (search) countQb.andWhere('product.name ILIKE :search OR product.description ILIKE :search', { search: `%${search}%` });
    if (categoryId) countQb.andWhere('product.categoryId = :categoryId', { categoryId });
    if (minPrice) countQb.andWhere('product.price >= :minPrice', { minPrice });
    if (maxPrice) countQb.andWhere('product.price <= :maxPrice', { maxPrice });
    const total = await countQb.getCount();

    const products = await qb.skip((+page - 1) * +limit).take(+limit).getMany();
    const result = { data: products, total, page: +page, limit: +limit };

    await this.cacheManager.set(cacheKey, result, 60000);
    
    return result;
  }

  async findOne(id: string) {
    const cacheKey = `product_${id}`;
    
    const cachedProduct = await this.cacheManager.get(cacheKey);
    if (cachedProduct) {
      console.log(`[CACHE HIT] ${cacheKey}`);
      return cachedProduct;
    }
    
    console.log(`[CACHE MISS] ${cacheKey}`);

    const product = await this.productRepo.createQueryBuilder('product')
      .leftJoinAndSelect('product.images', 'images')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.comments', 'comments')
      .where('product.id = :id', { id })
      .getOne();

    if (!product) throw new NotFoundException('Product not found');

    await this.cacheManager.set(cacheKey, product, 60000);
    
    return product;
  }

  async update(id: string, updateProductDto: UpdateProductDto, files?: Express.Multer.File[]) {
    const product = await this.findOne(id) as Product; 
    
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
        
        const publicUrl = this.minioService.getPublicUrl(key);
        await this.imageRepo.createQueryBuilder()
          .insert()
          .into(ProductImage)
          .values({
            name: file.originalname,
            url: publicUrl,
            productId: product.id,
          })
          .execute();
      }
    }

    // آپدیت در Elasticsearch
    const updatedProduct = await this.findOne(id);
    await this.productsElasticService.updateProduct(updatedProduct as Product);

    await this.invalidateProductsCache();
    await this.cacheManager.del(`product_${id}`);
    
    return updatedProduct;
  }

  async remove(id: string) {
    await this.findOne(id);
    
    // حذف از Elasticsearch
    await this.productsElasticService.deleteProduct(id);
    
    await this.productRepo.createQueryBuilder()
      .delete()
      .from(Product)
      .where('id = :id', { id })
      .execute();

    await this.invalidateProductsCache();
    await this.cacheManager.del(`product_${id}`);
      
    return { message: 'Product deleted' };
  }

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

    // آپدیت در Elasticsearch
    const updatedProduct = await this.findOne(productId);
    await this.productsElasticService.updateProduct(updatedProduct as Product);

    await this.cacheManager.del(`product_${productId}`);
    await this.invalidateProductsCache();
  }

  private buildFindAllCacheKey(query: any): string {
    const { page = 1, limit = 10, search = '', categoryId = '', minPrice = '', maxPrice = '', sort = '' } = query;
    return `products_list_p${page}_l${limit}_s${search}_c${categoryId}_min${minPrice}_max${maxPrice}_sort${sort}`;
  }

  private async invalidateProductsCache(): Promise<void> {
    try {
      const client = (this.cacheManager as any).store?.getClient?.();
      if (client && typeof client.keys === 'function') {
        const keys = await client.keys('products_list_*');
        if (keys.length > 0) {
          await client.del(...keys);
        }
      }
    } catch (error) {
      console.error('Error invalidating products cache:', error);
    }
  }
}