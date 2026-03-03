// src/users/users.service.ts
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { KidProfile } from './entities/kid-profile.entity';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private usersRepo: Repository<User>,
    @InjectRepository(KidProfile) private kidsRepo: Repository<KidProfile>,
  ) {}

  async create(dto: CreateUserDto): Promise<User> {
    const hashed = await bcrypt.hash(dto.password, 10);
    const user = this.usersRepo.create({
      email: dto.email,
      name: dto.name,
      password: hashed,
      role: dto.role ?? 'parent', // use provided role or default to 'parent'
    });
    return this.usersRepo.save(user);
  }

  async findByEmail(email: string) {
    return this.usersRepo.findOne({ where: { email }, relations: ['kids'] });
  }

  async findById(id: string) {
    const u = await this.usersRepo.findOne({
      where: { id },
      relations: ['kids'],
    });
    if (!u) throw new NotFoundException('User not found');
    return u;
  }

  async addKid(parentId: string, name: string, age?: number) {
    const parent = await this.findById(parentId);
    const kid = this.kidsRepo.create({ name, age, parent });
    return this.kidsRepo.save(kid);
  }

  /**
   * Update a kid profile belonging to a parent.
   * - parentId: id of parent (from JWT)
   * - kidId: uuid of kid_profile
   * - data: partial update fields { name?, age? }
   */
  async updateKid(
    parentId: string,
    kidId: string,
    data: { name?: string; age?: number },
  ): Promise<KidProfile> {
    // find kid and include parent relation
    const kid = await this.kidsRepo.findOne({
      where: { id: kidId },
      relations: ['parent'],
    });
    if (!kid) throw new NotFoundException('Kid not found');

    // ensure the kid belongs to the requesting parent
    const parent = kid.parent as User | undefined;
    if (!parent || (parent as any).id !== parentId) {
      throw new NotFoundException('Kid not found for this parent');
    }

    // apply updates
    if (data.name !== undefined) kid.name = data.name;
    if (data.age !== undefined) kid.age = data.age;

    return this.kidsRepo.save(kid);
  }

  /**
   * Delete a kid profile belonging to a parent.
   * - parentId: id of parent (from JWT)
   * - kidId: uuid of kid_profile
   */
  async deleteKid(parentId: string, kidId: string): Promise<{ success: true }> {
    const kid = await this.kidsRepo.findOne({
      where: { id: kidId },
      relations: ['parent'],
    });
    if (!kid) throw new NotFoundException('Kid not found');

    const parent = kid.parent as User | undefined;
    if (!parent || (parent as any).id !== parentId) {
      throw new NotFoundException('Kid not found for this parent');
    }

    await this.kidsRepo.remove(kid);
    return { success: true };
  }

  /**
   * Update user profile (partial) and optionally change password.
   * - If email changes, ensure uniqueness.
   * - To change password, caller must provide oldPassword and newPassword.
   */
  async update(userId: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.usersRepo.findOne({
      where: { id: userId },
      relations: ['kids'],
    });
    if (!user) throw new NotFoundException('User not found');

    // email change
    if (dto.email && dto.email !== user.email) {
      const exists = await this.usersRepo.findOne({
        where: { email: dto.email },
      });
      if (exists) throw new BadRequestException('Email already in use');
      user.email = dto.email;
    }

    // name change
    if (dto.name !== undefined) user.name = dto.name;

    // password change logic
    if (dto.newPassword !== undefined) {
      // require oldPassword
      if (!dto.oldPassword)
        throw new BadRequestException(
          'Old password is required to change password',
        );

      // verify old password
      const valid = await bcrypt.compare(dto.oldPassword, user.password);
      if (!valid) throw new BadRequestException('Old password is incorrect');

      // hash new password and set
      user.password = await bcrypt.hash(dto.newPassword, 10);
    }

    const saved = await this.usersRepo.save(user);
    // remove password before return
    delete (saved as any).password;
    return saved;
  }
}
