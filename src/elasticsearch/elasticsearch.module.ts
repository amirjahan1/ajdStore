import { Module, Global } from '@nestjs/common';
import { ElasticsearchProvider, ELASTICSEARCH_CLIENT } from './elasticsearch.provider';
import { ProductsElasticService } from './products-elastic.service';

@Global()
@Module({
  providers: [ElasticsearchProvider, ProductsElasticService],
  exports: [ElasticsearchProvider, ProductsElasticService],
})
export class ElasticsearchModule {}