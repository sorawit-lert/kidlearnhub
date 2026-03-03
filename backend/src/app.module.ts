import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path'; // ต้อง import 'path' เข้ามาเพื่อใช้ join

import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ContentModule } from './content/content.module'; // เพิ่ม ContentModule
import { AdminModule } from './admin/admin.module';

@Module({
  imports: [
    // 1. Config Module
    ConfigModule.forRoot({ isGlobal: true }),

    // 2. Static Files Module (ส่วนที่เพิ่มเข้ามา)
    // จะทำการให้บริการไฟล์ที่อยู่ในโฟลเดอร์ 'storage' โดยสามารถเข้าถึงได้ผ่าน URL ที่ขึ้นต้นด้วย '/storage'
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'storage'),
      serveRoot: '/storage',
    }),

    // 3. TypeORM Database Module
    TypeOrmModule.forRoot({
      type: 'postgres',
      url:
        process.env.DATABASE_URL ||
        'postgres://kidlearn:kidlearnpass@localhost:5432/kidlearn_db',
      autoLoadEntities: true,
      synchronize: true, // dev only (ควรตั้งเป็น false ใน production)
    }),

    // 4. Custom Modules
    UsersModule,
    AuthModule,
    ContentModule, // เพิ่ม ContentModule เข้ามา
    AdminModule,
  ],
})
export class AppModule {}
