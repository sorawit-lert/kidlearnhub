// src/users/entities/user.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn } from 'typeorm';
import { KidProfile } from './kid-profile.entity';
import { Content } from '../../content/entities/content.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column()
  name: string;

  @Column({ default: 'parent' })
  role: 'parent' | 'creator' | 'admin' | 'kid';

  @OneToMany(() => KidProfile, kid => kid.parent, { cascade: true })
  kids: KidProfile[];

  // ความสัมพันธ์กับ Content (creator เป็น User)
  @OneToMany(() => Content, content => content.creator)
  contents: Content[];

  // created_at: บันทึกเวลาที่สร้าง record อัตโนมัติ
  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;
}
