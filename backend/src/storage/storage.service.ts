// src/storage/storage.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { promises as fsPromises } from 'fs';

const { rm, access } = fsPromises;

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  root: string;

  constructor() {
    this.root =
      process.env.LOCAL_STORAGE_PATH || join(process.cwd(), 'storage');
    if (!existsSync(this.root)) mkdirSync(this.root, { recursive: true });
    const uploads = this.getUploadsPath();
    if (!existsSync(uploads)) mkdirSync(uploads, { recursive: true });
  }

  getUploadsPath() {
    return join(this.root, 'uploads');
  }

  /**
   * Ensure content folder exists and return absolute path.
   * Creates folder if missing.
   */
  getContentDir(contentId: string) {
    const p = join(this.getUploadsPath(), contentId);
    if (!existsSync(p)) mkdirSync(p, { recursive: true });
    return p;
  }

  /**
   * Convert stored relative path (uploads/<id>/file.ext) to public path served by server.
   * Example: 'uploads/<id>/file.mp4' -> '/storage/uploads/<id>/file.mp4'
   */
  publicPath(relativePath: string) {
    // relativePath like uploads/<contentId>/file.mp4
    return `/storage/${relativePath.replace(/\\/g, '/')}`;
  }

  /**
   * Best-effort remove storage/uploads/<contentId> directory and its contents.
   * Returns true if removed or not present; false on failure.
   * This method will NOT throw (it logs and returns false) so callers can decide behavior.
   */
  async removeContentFiles(contentId: string): Promise<boolean> {
    const dir = join(this.getUploadsPath(), contentId);
    try {
      // check existence first
      try {
        await access(dir);
      } catch (err) {
        // directory does not exist -> nothing to remove
        this.logger.log(
          `Storage folder not found for content ${contentId}, nothing to remove.`,
        );
        return true;
      }

      // remove recursively and force (Node 14.14+ supports rm with recursive)
      await rm(dir, { recursive: true, force: true });
      this.logger.log(
        `Removed storage folder for content ${contentId}: ${dir}`,
      );
      return true;
    } catch (err: any) {
      this.logger.warn(
        `Failed to remove storage folder for content ${contentId}: ${err?.message || err}`,
      );
      return false;
    }
  }
}
