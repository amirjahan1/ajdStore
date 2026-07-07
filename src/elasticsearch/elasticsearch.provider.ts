import { Provider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from '@elastic/elasticsearch';

export const ELASTICSEARCH_CLIENT = 'ELASTICSEARCH_CLIENT';

export const ElasticsearchProvider: Provider = {
  provide: ELASTICSEARCH_CLIENT,
  inject: [ConfigService],
  useFactory: (configService: ConfigService) => {
    const host = configService.get<string>('ELASTIC_HOST') || 'http://localhost';
    const port = configService.get<string>('ELASTIC_PORT') || '9200';
    
    // ساخت URL کامل با پورت
    const node = `${host}:${port}`;
    
    console.log(`🔌 Connecting to Elasticsearch: ${node}`);
    
    // چون xpack.security.enabled=false است، auth لازم نیست
    return new Client({
      node: node,
    });
  },
};