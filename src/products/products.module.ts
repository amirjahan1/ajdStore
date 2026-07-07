import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from './entities/product.entity';
import { ProductImage } from './entities/product-image.entity';
import { MinioService } from 'src/Bucket/minio.service'; // اضافه کردن مستقیم سرویس

@Module({
  imports: [TypeOrmModule.forFeature([Product, ProductImage])],
  controllers: [ProductsController],
  providers: [ProductsService, MinioService], // قرار دادن در providers
  exports: [ProductsService],
})
export class ProductsModule {}