// src/auth/auth.controller.ts
import { Controller, Post, Body, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { CreateUserDto } from '../users/dto/create-user.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private usersService: UsersService,
  ) {}

  @Post('signup')
  async signup(@Body() body: CreateUserDto) {
    const exists = await this.usersService.findByEmail(body.email);
    if (exists) throw new UnauthorizedException('Email already exists');
    const user = await this.usersService.create(body);
    delete (user as any).password;
    return user;
  }

  @Post('login')
  async login(@Body() body: { email: string; password: string }) {
    const user = await this.usersService.findByEmail(body.email);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const valid = await this.authService.validateUser(
      body.email,
      body.password,
    );
    if (!valid) throw new UnauthorizedException('Invalid credentials');
    return this.authService.login(user);
  }
}
