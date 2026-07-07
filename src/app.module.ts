import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import {ConfigModule, ConfigService} from '@nestjs/config'
import { TypeOrmModule } from '@nestjs/typeorm'
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { MailerModule } from '@nestjs-modules/mailer'
import { join, parse } from 'path';
import { CategoriesModule } from './categories/categories.module';
import { ProductsModule } from './products/products.module';
import { CommentsModule } from './comments/comments.module';
import { CartsModule } from './carts/carts.module';
import { OrdersModule } from './orders/orders.module';
 
@Module({
  imports: [
      ConfigModule.forRoot({
        isGlobal:true,
        envFilePath: '.env'
      }),
      ThrottlerModule.forRoot([{
        ttl: 60000,
        limit:10,
      }])
      ,
      MailerModule.forRoot({
        transport: {
          host: process.env.MAIL_HOST,
          port: Number(process.env.MAIL_PORT),
          secure: process.env.MAIL_SECURE === 'true',
          auth: {
            user: process.env.MAIL_USER,
            pass: process.env.MAIL_PASS
          }
        },
        defaults: {
          from: `suppoer ${process.env.MAIL_USER}`
        },
        template: {
          dir: join(__dirname,)
        }
      })
      ,
      TypeOrmModule.forRootAsync({
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: (configService: ConfigService) =>({
          type: 'postgres',
          host: configService.get<string>('POSTGRES_HOST'),
          port: configService.get<number|any>('POSTGRES_PORT'),
          username: configService.get<string>('POSTGRES_USER'),
          password: configService.get<string>('POSTGRES_PASSWORD'),
          database: configService.get<string>('POSTGRES_DB'),
          autoLoadEntities: true,
          synchronize: true,
          // logging:true
        })
      }),

     
      UsersModule,
      AuthModule,
      CategoriesModule,
      ProductsModule,
      CommentsModule,
      CartsModule,
      OrdersModule
     
  ],
  controllers: [AppController],
  providers: [AppService,
  {
    provide: APP_GUARD,
    useClass: ThrottlerGuard
  }
  ],
})
export class AppModule {}
