// src/admin/admin.controller.ts
import {
  Controller,
  Get,
  Query,
  UseGuards,
  Put,
  Param,
  Body,
  Delete,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UpdateUserRoleDto } from './dto/update-user-role.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Controller('admin')
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('overview')
  async overview() {
    return this.adminService.overview();
  }

  @Get('users-timeseries')
  async usersTimeseries(@Query('days') days?: string) {
    const d = days ? Number(days) : 30;
    return this.adminService.usersTimeseries(d);
  }

  @Get('top-creators')
  async topCreators(@Query('limit') limit?: string) {
    const l = limit ? Number(limit) : 20;
    return this.adminService.topCreators(l);
  }

  @Get('contents-by-category')
  async contentsByCategory() {
    return this.adminService.contentsByCategory();
  }

  // users CRUD
  @Get('users')
  async listUsers(@Query('page') page = '1', @Query('q') q?: string) {
    const p = Number(page) || 1;
    return this.adminService.listUsers(p, q);
  }

  @Put('users/:id')
  async updateUserRole(
    @Param('id') id: string,
    @Body() dto: UpdateUserRoleDto,
  ) {
    return this.adminService.updateUserRole(id, dto);
  }

  @Delete('users/:id')
  async removeUser(@Param('id') id: string) {
    return this.adminService.removeUser(id);
  }

  // contents
  // ‼️‼️‼️ แก้ไขฟังก์ชันนี้ ‼️‼️‼️
  @Get('contents')
  async listContents(
    @Query('page') page = '1',
    @Query('q') q?: string, // 👈 1. เพิ่มการรับ @Query('q')
  ) {
    const p = Number(page) || 1;
    return this.adminService.listContents(p, q); // 👈 2. ส่ง q ต่อไปให้ Service
  }

  @Delete('contents/:id')
  async removeContent(@Param('id') id: string) {
    return this.adminService.removeContent(id);
  }
}
