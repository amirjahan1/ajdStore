import { Injectable, Inject, OnModuleInit, Logger } from '@nestjs/common';
import { Client } from '@elastic/elasticsearch';
import { ELASTICSEARCH_CLIENT } from './elasticsearch.provider';
import { Product } from 'src/products/entities/product.entity';

@Injectable()
export class ProductsElasticService implements OnModuleInit {
  private readonly logger = new Logger(ProductsElasticService.name);
  private readonly indexName = 'products';

  constructor(
    @Inject(ELASTICSEARCH_CLIENT) private readonly esClient: Client,
  ) {}

  async onModuleInit() {
    await this.createIndex();
  }

  private async createIndex() {
    try {
      const indexExists = await this.esClient.indices.exists({ index: this.indexName });

      // در نسخه جدید، indices.exists مستقیماً boolean برمی‌گرداند
      if (!indexExists) {
        await this.esClient.indices.create({
          index: this.indexName,
          mappings: {
            properties: {
              id: { type: 'keyword' },
              name: {
                type: 'text',
                analyzer: 'standard',
                fields: {
                  keyword: { type: 'keyword' },
                },
              },
              description: { type: 'text', analyzer: 'standard' },
              price: { type: 'float' },
              stock: { type: 'integer' },
              categoryId: { type: 'keyword' },
              categoryName: { type: 'keyword' },
              commentCount: { type: 'integer' },
              rateSum: { type: 'float' },
              createdAt: { type: 'date' },
              updatedAt: { type: 'date' },
            },
          },
        } as any);
        this.logger.log(`✅ Elasticsearch index '${this.indexName}' created`);
      } else {
        this.logger.log(`✅ Elasticsearch index '${this.indexName}' already exists`);
      }
    } catch (error: any) {
      this.logger.error('❌ Error creating Elasticsearch index:', error?.message);
    }
  }

  async indexProduct(product: Product) {
    try {
      await this.esClient.index({
        index: this.indexName,
        id: product.id,
        document: {
          id: product.id,
          name: product.name,
          description: product.description,
          price: parseFloat(product.price as any),
          stock: product.stock,
          categoryId: product.categoryId,
          categoryName: (product as any).category?.name,
          commentCount: parseInt(product.commentCount) || 0,
          rateSum: parseFloat(product.rateSum) || 0,
          createdAt: product.createdAt,
          updatedAt: product.updatedAt,
        },
        refresh: 'wait_for',
      } as any);
      this.logger.log(`📝 Indexed product: ${product.id}`);
    } catch (error: any) {
      this.logger.error(`❌ Error indexing product ${product.id}:`, error?.message);
    }
  }

  async updateProduct(product: Product) {
    try {
      await this.esClient.update({
        index: this.indexName,
        id: product.id,
        doc: {
          name: product.name,
          description: product.description,
          price: parseFloat(product.price as any),
          stock: product.stock,
          categoryId: product.categoryId,
          categoryName: (product as any).category?.name,
          commentCount: parseInt(product.commentCount) || 0,
          rateSum: parseFloat(product.rateSum) || 0,
          updatedAt: new Date(),
        },
        refresh: 'wait_for',
      } as any);
      this.logger.log(`🔄 Updated product in Elasticsearch: ${product.id}`);
    } catch (error: any) {
      this.logger.error(`❌ Error updating product ${product.id}:`, error?.message);
    }
  }

  async deleteProduct(productId: string) {
    try {
      await this.esClient.delete({
        index: this.indexName,
        id: productId,
        refresh: 'wait_for',
      } as any);
      this.logger.log(`🗑️ Deleted product from Elasticsearch: ${productId}`);
    } catch (error: any) {
      if (error?.meta?.statusCode !== 404) {
        this.logger.error(`❌ Error deleting product ${productId}:`, error?.message);
      }
    }
  }

  async searchProducts(query: any): Promise<any> {
    const { page = 1, limit = 10, search, categoryId, minPrice, maxPrice, sort } = query;

    const must: any[] = [];
    const filter: any[] = [];

    if (search) {
      must.push({
        multi_match: {
          query: search,
          fields: ['name^3', 'description'],
          type: 'best_fields',
          fuzziness: 'AUTO',
        },
      });
    }

    if (categoryId) {
      filter.push({
        term: { categoryId: categoryId },
      });
    }

    if (minPrice || maxPrice) {
      const range: any = {};
      if (minPrice) range.gte = parseFloat(minPrice);
      if (maxPrice) range.lte = parseFloat(maxPrice);
      filter.push({ range: { price: range } });
    }

    let sortOption: any[] = [{ createdAt: { order: 'desc' } }];
    if (sort === 'price_asc') {
      sortOption = [{ price: { order: 'asc' } }];
    } else if (sort === 'price_desc') {
      sortOption = [{ price: { order: 'desc' } }];
    }

    const body = {
      from: (+page - 1) * +limit,
      size: +limit,
      query: {
        bool: {
          must: must.length > 0 ? must : [{ match_all: {} }],
          filter: filter,
        },
      },
      sort: sortOption,
    };

    try {
      const result: any = await this.esClient.search({
        index: this.indexName,
        body: body,
      } as any);

      const hits = result.hits?.hits?.map((hit: any) => ({
        ...hit._source,
        _score: hit._score,
      })) || [];

      const total = typeof result.hits?.total === 'object'
        ? result.hits.total.value
        : result.hits?.total || 0;

      return {
        data: hits,
        total: total,
        page: +page,
        limit: +limit,
      };
    } catch (error: any) {
      this.logger.error('❌ Elasticsearch search error:', error?.message);
      return null;
    }
  }

  async bulkIndex(products: Product[]) {
    try {
      const body = products.flatMap((product) => [
        { index: { _index: this.indexName, _id: product.id } },
        {
          id: product.id,
          name: product.name,
          description: product.description,
          price: parseFloat(product.price as any),
          stock: product.stock,
          categoryId: product.categoryId,
          categoryName: (product as any).category?.name,
          commentCount: parseInt(product.commentCount) || 0,
          rateSum: parseFloat(product.rateSum) || 0,
          createdAt: product.createdAt,
          updatedAt: product.updatedAt,
        },
      ]);

      await this.esClient.bulk({ body, refresh: 'wait_for' } as any);
      this.logger.log(`✅ Bulk indexed ${products.length} products`);
    } catch (error: any) {
      this.logger.error('❌ Bulk index error:', error?.message);
    }
  }

  async syncAllProducts(products: Product[]) {
    try {
      try {
        await this.esClient.indices.delete({ index: this.indexName });
      } catch (e) {}

      await this.createIndex();

      if (products.length > 0) {
        await this.bulkIndex(products);
      }

      this.logger.log(`✅ Synced ${products.length} products to Elasticsearch`);
    } catch (error: any) {
      this.logger.error('❌ Sync error:', error?.message);
    }
  }
}