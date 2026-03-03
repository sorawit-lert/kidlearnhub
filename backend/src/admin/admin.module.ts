// src/admin/admin.module.ts
import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { Content } from '../content/entities/content.entity';
import { Rendition } from '../content/entities/rendition.entity';
import { StorageService } from '../storage/storage.service';

@Module({
  imports: [TypeOrmModule.forFeature([User, Content, Rendition])],
  controllers: [AdminController],
  providers: [AdminService, StorageService],
  exports: [AdminService],
})
export class AdminModule {}
