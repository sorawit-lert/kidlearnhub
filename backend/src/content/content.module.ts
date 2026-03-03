import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Content } from './entities/content.entity';
import { Rendition } from './entities/rendition.entity';
import { ContentService } from './content.service';
import { ContentController } from './content.controller';
import { StorageService } from '../storage/storage.service';

@Module({
  imports: [TypeOrmModule.forFeature([Content, Rendition])],
  controllers: [ContentController],
  providers: [ContentService, StorageService],
  exports: [ContentService],
})
export class ContentModule {}
