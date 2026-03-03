// src/content/entities/content.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne, CreateDateColumn, JoinColumn } from 'typeorm';
import { Rendition } from './rendition.entity';
import { User } from '../../users/entities/user.entity';

@Entity()
export class Content {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ nullable: true })
  category?: string;

  @Column({ type: 'int', nullable: true })
  age_from?: number;

  @Column({ type: 'int', nullable: true })
  age_to?: number;

  @Column({ default: 'draft' })
  status: 'draft' | 'pending' | 'published';

  // Creator relation (many contents -> one user)
  @ManyToOne(() => User, (user) => user.contents, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'creatorId' })
  creator?: User;

  @OneToMany(() => Rendition, (r) => r.content, { cascade: true })
  renditions: Rendition[];

  @CreateDateColumn()
  createdAt: Date;
}
