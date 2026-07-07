import { Injectable, OnModuleInit } from '@nestjs/common';
import { 
  S3Client, 
  PutObjectCommand, 
  CreateBucketCommand, 
  HeadBucketCommand,
  PutBucketPolicyCommand
} from '@aws-sdk/client-s3';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MinioService implements OnModuleInit {
  private s3: S3Client;
  private readonly bucketName = 'uploads';
  private readonly publicUrl: string;

  constructor(private configService: ConfigService) {
    const endpoint = this.configService.get<string>('MINIO_ENDPOINT')!;
    
    this.s3 = new S3Client({
      region: 'us-east-1',
      endpoint: endpoint,
      forcePathStyle: true,
      credentials: {
        accessKeyId: this.configService.get<string>('MINIO_ROOT_USER')!,
        secretAccessKey: this.configService.get<string>('MINIO_ROOT_PASSWORD')!,
      },
    });
    
    this.publicUrl = endpoint;
  }

  async onModuleInit() {
    try {
      await this.s3.send(new HeadBucketCommand({ Bucket: this.bucketName }));
      console.log(`Bucket '${this.bucketName}' already exists.`);
    } catch (error) {
      await this.s3.send(new CreateBucketCommand({ Bucket: this.bucketName }));
      console.log(`Bucket '${this.bucketName}' created.`);
    }
    
    // تنظیم policy برای public access
    const bucketPolicy = {
      Version: '2012-10-17',
      Statement: [
        {
          Effect: 'Allow',
          Principal: '*',
          Action: ['s3:GetObject'],
          Resource: [`arn:aws:s3:::${this.bucketName}/*`]
        }
      ]
    };
    
    try {
      await this.s3.send(
        new PutBucketPolicyCommand({
          Bucket: this.bucketName,
          Policy: JSON.stringify(bucketPolicy)
        })
      );
      console.log(`Bucket '${this.bucketName}' policy set to public.`);
    } catch (error) {
      console.error('Error setting bucket policy:', error);
    }
  }

  async uploadFile(key: string, body: Buffer, contentType: string) {
    await this.s3.send(
      new PutObjectCommand({
        Bucket: this.bucketName,
        Key: key,
        Body: body,
        ContentType: contentType,
        ACL: 'public-read', // مهم: دسترسی عمومی
      }),
    );
  }

  getPublicUrl(key: string): string {
    return `${this.publicUrl}/${this.bucketName}/${key}`;
  }

  buildKey(entity: string, id: string, folder: string, filename: string): string {
    return `${entity}/${id}/${folder}/${filename}`;
  }
}