// src/content/content.service.ts
import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Content } from './entities/content.entity';
import { Rendition } from './entities/rendition.entity';
import { CreateContentDto } from './dto/create-content.dto';
import { UpdateContentDto } from './dto/update-content.dto';
import { StorageService } from '../storage/storage.service';
import { join } from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';
import { rmSync } from 'fs';

const execAsync = promisify(exec);

@Injectable()
export class ContentService {
  private readonly logger = new Logger(ContentService.name);

  constructor(
    @InjectRepository(Content) private contentRepo: Repository<Content>,
    @InjectRepository(Rendition) private rendRepo: Repository<Rendition>,
    private storage: StorageService,
  ) {}

  async create(dto: CreateContentDto, creatorId?: string) {
    const content = this.contentRepo.create({ ...dto, status: 'draft' });
    if (creatorId) {
      (content as any).creator = { id: creatorId } as any;
    }
    return this.contentRepo.save(content);
  }

  async list(creatorId?: string) {
    if (creatorId) {
      return this.contentRepo.find({
        where: { creator: { id: creatorId } as any },
        relations: ['renditions', 'creator'],
        order: { createdAt: 'DESC' },
      });
    }
    return this.contentRepo.find({
      where: { status: 'published' },
      relations: ['renditions', 'creator'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string) {
    const c = await this.contentRepo.findOne({
      where: { id },
      relations: ['renditions', 'creator'],
    });
    if (!c) throw new NotFoundException('Content not found');
    return c;
  }

  async registerOriginal(
    contentId: string,
    filename: string,
    relativePath: string,
  ) {
    const content = await this.contentRepo.findOne({
      where: { id: contentId },
    });
    if (!content)
      throw new NotFoundException('Content not found: ' + contentId);

    const originalRend = this.rendRepo.create({
      content,
      type: 'original',
      path: relativePath,
    });
    await this.rendRepo.save(originalRend);

    try {
      const contentDir = this.storage.getContentDir(contentId);
      const inputPath = join(contentDir, filename);
      const thumbName = 'thumbnail.jpg';
      const thumbPath = join(contentDir, thumbName);

      const cmd = `ffmpeg -y -i "${inputPath}" -ss 00:00:02 -vframes 1 "${thumbPath}"`;
      await execAsync(cmd);

      const thumbRelative = `uploads/${contentId}/${thumbName}`;
      const thumbRend = this.rendRepo.create({
        content,
        type: 'thumbnail',
        path: thumbRelative,
      });
      await this.rendRepo.save(thumbRend);
    } catch (err) {
      this.logger.warn('Thumbnail generation failed: ' + (err?.message || err));
    }

    content.status = 'published';
    await this.contentRepo.save(content);

    return { success: true };
  }

  /**
   * Update content metadata.
   */
  async update(id: string, dto: UpdateContentDto): Promise<Content> {
    const content = await this.contentRepo.findOne({
      where: { id },
      relations: ['creator'],
    });
    if (!content) throw new NotFoundException('Content not found');

    if (dto.title !== undefined) content.title = dto.title;
    if (dto.description !== undefined) content.description = dto.description;
    if (dto.category !== undefined) content.category = dto.category;
    if (dto.age_from !== undefined) content.age_from = dto.age_from;
    if (dto.age_to !== undefined) content.age_to = dto.age_to;

    return this.contentRepo.save(content);
  }

  /**
   * Remove content (hard delete) and delete files on disk under storage/uploads/<id>.
   * Caller permission must be checked by controller.
   */
  async remove(id: string): Promise<{ success: true }> {
    const content = await this.contentRepo.findOne({ where: { id } });
    if (!content) throw new NotFoundException('Content not found');

    // remove DB record first
    await this.contentRepo.remove(content);

    // then remove files on disk (best-effort, do not throw on error)
    try {
      const dir = join(process.cwd(), 'storage', 'uploads', id);
      rmSync(dir, { recursive: true, force: true });
      this.logger.log(`Removed storage folder for content ${id}: ${dir}`);
    } catch (err) {
      this.logger.warn(
        `Failed to remove storage folder for content ${id}: ${(err as any)?.message || err}`,
      );
    }

    return { success: true };
  }
}
