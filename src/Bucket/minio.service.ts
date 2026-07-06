import { Injectable, OnModuleInit } from '@nestjs/common';
import { 
  S3Client, 
  PutObjectCommand, 
  CreateBucketCommand, 
  HeadBucketCommand 
} from '@aws-sdk/client-s3';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MinioService implements OnModuleInit {
  private s3: S3Client;
  private readonly bucketName = 'uploads';

  constructor(private configService: ConfigService) {
    this.s3 = new S3Client({
      region: 'us-east-1',
      endpoint: this.configService.get<string>('MINIO_ENDPOINT')!,
      forcePathStyle: true,
      credentials: {
        accessKeyId: this.configService.get<string>('MINIO_ROOT_USER')!,
        secretAccessKey: this.configService.get<string>('MINIO_ROOT_PASSWORD')!,
      },
    });
  }

  async onModuleInit() {
    try {
      await this.s3.send(new HeadBucketCommand({ Bucket: this.bucketName }));
      console.log(`Bucket '${this.bucketName}' already exists.`);
    } catch (error) {
      await this.s3.send(new CreateBucketCommand({ Bucket: this.bucketName }));
      console.log(`Bucket '${this.bucketName}' created.`);
    }
  }

  async uploadFile(key: string, body: Buffer, contentType: string) {
    await this.s3.send(
      new PutObjectCommand({
        Bucket: this.bucketName,
        Key: key,
        Body: body,
        ContentType: contentType,
      }),
    );
  }

 
  buildKey(entity: string, id: string, folder: string, filename: string): string {
    return `${entity}/${id}/${folder}/${filename}`;
  }
}