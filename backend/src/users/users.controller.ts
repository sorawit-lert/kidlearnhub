// src/users/users.controller.ts

import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Request,
  Patch,
  Param,
  Delete,
  Put,
} from '@nestjs/common';

import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { CreateKidDto } from './dto/create-kid.dto';
import { UpdateKidDto } from './dto/update-kid.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UpdateUserDto } from './dto/update-user.dto';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  // Signup (ใช้ Auth จริงๆ แต่คงไว้นี่ได้)
  @Post('register')
  async register(@Body() dto: CreateUserDto) {
    const user = await this.usersService.create(dto);
    delete (user as any).password;
    return user;
  }

  // Return profile ของ user ที่ login อยู่
  @UseGuards(JwtAuthGuard)
  @Get('me')
  async me(@Request() req) {
    const user = await this.usersService.findById(req.user.userId);
    delete (user as any).password;
    return user;
  }

  // Allow user to update their own profile
  @UseGuards(JwtAuthGuard)
  @Put('me')
  async updateMe(@Request() req, @Body() dto: UpdateUserDto) {
    const updated = await this.usersService.update(req.user.userId, dto);
    // ensure password is not returned
    delete (updated as any).password;
    return updated;
  }

  // ============= KIDS =============

  // CREATE
  @UseGuards(JwtAuthGuard)
  @Post('kids')
  async addKid(@Request() req, @Body() body: CreateKidDto) {
    return this.usersService.addKid(req.user.userId, body.name, body.age);
  }

  // UPDATE (PUT - replace / full update)
  @UseGuards(JwtAuthGuard)
  @Put('kids/:kidId')
  async putKid(
    @Request() req,
    @Param('kidId') kidId: string,
    @Body() body: UpdateKidDto,
  ) {
    return this.usersService.updateKid(req.user.userId, kidId, body);
  }

  // UPDATE (PATCH - partial update)
  @UseGuards(JwtAuthGuard)
  @Patch('kids/:kidId')
  async patchKid(
    @Request() req,
    @Param('kidId') kidId: string,
    @Body() body: UpdateKidDto,
  ) {
    return this.usersService.updateKid(req.user.userId, kidId, body);
  }

  // DELETE
  @UseGuards(JwtAuthGuard)
  @Delete('kids/:kidId')
  async deleteKid(@Request() req, @Param('kidId') kidId: string) {
    return this.usersService.deleteKid(req.user.userId, kidId);
  }
}
