// src/admin/admin.service.ts
import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { Content } from '../content/entities/content.entity';
import { Rendition } from '../content/entities/rendition.entity';
import { UpdateUserRoleDto } from './dto/update-user-role.dto';
import { StorageService } from '../storage/storage.service';

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);

  constructor(
    private ds: DataSource,
    @InjectRepository(User) private usersRepo: Repository<User>,
    @InjectRepository(Content) private contentRepo: Repository<Content>,
    @InjectRepository(Rendition) private rendRepo: Repository<Rendition>,
    private storage: StorageService, // <-- injected
  ) {}

  // ---------- Simple CRUD for users/contents ----------
  async listUsers(page = 1, q?: string, perPage = 50) {
    const qb = this.usersRepo
      .createQueryBuilder('u')
      .leftJoinAndSelect('u.kids', 'kids')
      .orderBy('u.created_at', 'DESC')
      .skip((page - 1) * perPage)
      .take(perPage);

    if (q) {
      qb.where('u.name ILIKE :q OR u.email ILIKE :q', { q: `%${q}%` });
    }

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, perPage };
  }

  async updateUserRole(id: string, dto: UpdateUserRoleDto) {
    const user = await this.usersRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    if (dto.role) user.role = dto.role as any;
    return this.usersRepo.save(user);
  }

  async removeUser(id: string) {
    const user = await this.usersRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    await this.usersRepo.remove(user);
    return { success: true };
  }

  // ‼️‼️‼️ แก้ไขจุดที่ 1: เพิ่ม q?: string ‼️‼️‼️
  async listContents(page = 1, q?: string, perPage = 50) {
    const qb = this.contentRepo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.creator', 'creator')
      .leftJoinAndSelect('c.renditions', 'renditions')
      .orderBy('c.createdAt', 'DESC')
      .skip((page - 1) * perPage)
      .take(perPage);

    // ‼️‼️‼️ แก้ไขจุดนี้ครับ ‼️‼️‼️
    if (q) {
      // เพิ่ม OR c.category ILIKE :q เข้าไปในเงื่อนไข
      qb.where(
        'c.title ILIKE :q OR c.description ILIKE :q OR c.category ILIKE :q',
        {
          q: `%${q}%`,
        },
      );
    }

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, perPage };
  }

  // ---------- Advanced SQL / Reports (use DataSource.raw queries) ----------
  async overview() {
    // ‼️‼️‼️ แก้ไขจุดที่ 3: แก้ไข SQL ให้ลบ storage_est ออก ‼️‼️‼️
    const sql = `
      WITH user_stats AS (
        SELECT
          COUNT(*) AS total_users,
          COUNT(CASE WHEN created_at >= NOW() - INTERVAL '30 days' THEN 1 END) AS users_30d,
          COUNT(CASE WHEN role = 'creator' THEN 1 END) AS creators
        FROM "user"
      ),
      content_stats AS (
        SELECT
          COUNT(*) AS total_contents,
          COUNT(CASE WHEN status = 'published' THEN 1 END) AS published
        FROM content
      )
      -- ลบ CTE ของ storage_est ที่มีปัญหาออกไป
      -- และส่ง 0 AS total_bytes กลับไปแทน
      SELECT u.*, c.*, 0 AS total_bytes
      FROM user_stats u CROSS JOIN content_stats c;
    `;
    const rows = await this.ds.query(sql);
    return rows[0] ?? {};
  }

  async usersTimeseries(days = 30) {
    const numDays = days - 1; // e.g., 29
    const sql = `
      WITH days AS (
        SELECT generate_series(
          date_trunc('day', NOW() - ($1 * INTERVAL '1 day')), 
          date_trunc('day', NOW()), 
          INTERVAL '1 day'
        )::date AS day
      )
      SELECT d.day,
             COALESCE(count(u.id),0) AS signups
      FROM days d
      LEFT JOIN "user" u ON date(u.created_at) = d.day
      GROUP BY d.day
      ORDER BY d.day;
    `;
    return this.ds.query(sql, [numDays]);
  }

  async topCreators(limit = 20) {
    const sql = `
      SELECT u.id as creator_id, u.name, u.email,
             -- ใช้นับ content ID ที่ไม่ซ้ำกัน
             COUNT(DISTINCT CASE WHEN c.status='published' THEN c.id END) AS published_count,
             
             COUNT(CASE WHEN r.type='original' THEN r.id END) AS original_renditions,
             
             -- ใช้นับ content ID ที่ไม่ซ้ำกันสำหรับตัวหาร
             ROUND( (COUNT(r.id)::decimal) / NULLIF(COUNT(DISTINCT c.id),0), 2) AS avg_renditions_per_content
      FROM "user" u
      LEFT JOIN content c ON c."creatorId" = u.id
      LEFT JOIN rendition r ON r."contentId" = c.id
      WHERE u.role = 'creator'
      GROUP BY u.id, u.name, u.email
      ORDER BY published_count DESC
      LIMIT $1;
    `;
    return this.ds.query(sql, [limit]);
  }

  async contentsByCategory() {
    const sql = `
      SELECT category,
             age_group,
             COUNT(*) AS cnt
      FROM (
        SELECT
          c.*,
          CASE
            WHEN age_from IS NULL AND age_to IS NULL THEN 'all'
            WHEN age_to IS NULL THEN age_from::text || '+'
            WHEN age_from IS NULL THEN '0-' || age_to::text
            ELSE (age_from::text || '-' || age_to::text)
          END AS age_group
        FROM content c
        WHERE c.status='published'
      ) t
      GROUP BY ROLLUP (category, age_group)
      ORDER BY category NULLS LAST, age_group;
    `;
    return this.ds.query(sql);
  }

  /**
   * Remove content and delete storage files under storage/uploads/<id>.
   * Order: remove DB record then attempt filesystem cleanup (best-effort).
   */
  async removeContent(id: string) {
    const content = await this.contentRepo.findOne({ where: { id } });
    if (!content) throw new NotFoundException('Content not found');

    // remove DB record first (so foreign keys cascade)
    await this.contentRepo.remove(content);

    // then try to remove files - best effort
    try {
      const ok = await this.storage.removeContentFiles(id);
      if (!ok) {
        this.logger.warn(`Storage cleanup for content ${id} returned false`);
      }
    } catch (err) {
      this.logger.warn(
        `Error during storage cleanup for content ${id}: ${(err as any)?.message || err}`,
      );
    }

    return { success: true };
  }
}
