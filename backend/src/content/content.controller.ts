// src/content/content.controller.ts
import {
  Controller,
  Post,
  Body,
  UseInterceptors,
  UploadedFile,
  Param,
  Get,
  NotFoundException,
  BadRequestException,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
  Put,
  Delete,
  ForbiddenException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';

import { ContentService } from './content.service';
import { CreateContentDto } from './dto/create-content.dto';
import { UpdateContentDto } from './dto/update-content.dto';
import { StorageService } from '../storage/storage.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('contents')
export class ContentController {
  constructor(
    private contentService: ContentService,
    private storage: StorageService,
  ) {}

  @Get()
  async listPublic() {
    return this.contentService.list();
  }

  @UseGuards(JwtAuthGuard)
  @Get('mine')
  async listMine(@Request() req) {
    const userId = req.user.userId;
    return this.contentService.list(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Request() req, @Body() dto: CreateContentDto) {
    const created = await this.contentService.create(dto, req.user.userId);
    return created;
  }

  @Get(':id')
  async get(@Param('id') id: string) {
    return this.contentService.findOne(id);
  }

  // PUT: update metadata (only creator or admin)
  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async update(
    @Request() req,
    @Param('id') id: string,
    @Body() dto: UpdateContentDto,
  ) {
    // find content with creator relation
    const content = await this.contentService.findOne(id);
    const callerId = req.user.userId;
    const callerRole = req.user.role ?? (req.user as any).roles ?? null; // be flexible

    const ownerId = content.creator ? (content.creator as any).id : null;

    if (!(callerRole === 'admin' || (ownerId && ownerId === callerId))) {
      throw new ForbiddenException(
        'You do not have permission to update this content',
      );
    }

    const updated = await this.contentService.update(id, dto);
    return updated;
  }

  // DELETE: remove content (only creator or admin)
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async delete(@Request() req, @Param('id') id: string) {
    const content = await this.contentService.findOne(id);
    const callerId = req.user.userId;
    const callerRole = req.user.role ?? (req.user as any).roles ?? null;
    const ownerId = content.creator ? (content.creator as any).id : null;

    if (!(callerRole === 'admin' || (ownerId && ownerId === callerId))) {
      throw new ForbiddenException(
        'You do not have permission to delete this content',
      );
    }

    return this.contentService.remove(id);
  }

  // upload (unchanged except small corrections)
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (req, file, cb) => {
          try {
            const contentId = req.params.id;
            // ✅ FIX: เปลี่ยน null เป็น ''
            if (!contentId) return cb(new Error('Missing content id'), '');
            const uploadsRoot = join(process.cwd(), 'storage', 'uploads');
            const dir = join(uploadsRoot, contentId);
            if (!existsSync(uploadsRoot))
              mkdirSync(uploadsRoot, { recursive: true });
            if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
            cb(null, dir);
          } catch (err) {
            // ✅ FIX: เปลี่ยน null เป็น ''
            cb(err as any, '');
          }
        },
        filename: (req, file, cb) => {
          const ext = file.originalname.split('.').pop();
          const filename = `${uuidv4()}.${ext}`;
          cb(null, filename);
        },
      }),
      limits: { fileSize: 1024 * 1024 * 1024 },
      fileFilter: (req, file, cb) => {
        const allowed = /video|audio/;
        if (allowed.test(file.mimetype)) cb(null, true);
        else
          cb(
            new BadRequestException('Only audio/video files allowed') as any,
            false,
          );
      },
    }),
  )
  @Post(':id/upload')
  @HttpCode(HttpStatus.OK)
  async upload(
    @Request() req,
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('File not received');
    }

    const content = await this.contentService.findOne(id);
    if (
      content.creator &&
      (content.creator as any).id !== req.user.userId &&
      req.user.role !== 'admin'
    ) {
      throw new BadRequestException('You are not the creator of this content');
    }

    const relative = `uploads/${id}/${file.filename}`;
    await this.contentService.registerOriginal(id, file.filename, relative);
    const publicPath = this.storage.publicPath(relative);
    return { success: true, path: publicPath };
  }
}
