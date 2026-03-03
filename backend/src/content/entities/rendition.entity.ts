// src/content/entities/rendition.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { Content } from './content.entity';

@Entity()
export class Rendition {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Explicit join column name to ensure FK column is "contentId"
  @ManyToOne(() => Content, content => content.renditions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'contentId' })
  content: Content;

  @Column()
  type: string; // 'original' | 'thumbnail' | 'mp4' | 'hls' etc

  @Column()
  path: string; // relative path under storage root (e.g. uploads/<contentId>/file.mp4)

  @CreateDateColumn()
  createdAt: Date;
}
