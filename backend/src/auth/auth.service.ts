import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UserRole } from '@prisma/client';
import { UserResponse, JwtPayload } from '../common/types/user.types';
import { GoogleUser } from '../common/types/google.types';
import { User } from '@prisma/client';
import { LoggerService, LogType, LogLevel } from '../logger/logger.service';

interface TokenResponse {
  access_token: string;
  user: UserResponse;
}

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private loggerService: LoggerService,
  ) {}

  async register(registerDto: RegisterDto): Promise<UserResponse> {
    const { email, password, name, role } = registerDto;

    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await this.prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: (role as unknown as UserRole) || UserRole.CUSTOMER,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatar: true,
        createdAt: true,
      },
    });

    // Log user registration
    await this.loggerService.logAnalytics(
      'User registered',
      user.id,
      user.role,
      { email: user.email, name: user.name },
    );

    return user;
  }

  async login(loginDto: LoginDto): Promise<TokenResponse> {
    const { email, password } = loginDto;

    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user || !user.password) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      await this.loggerService.log(
        LogLevel.WARN,
        LogType.AUTH,
        'Failed login attempt - invalid password',
        { email },
      );
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      await this.loggerService.log(
        LogLevel.WARN,
        LogType.AUTH,
        'Failed login attempt - account deactivated',
        { email, userId: user.id },
      );
      throw new UnauthorizedException('Account is deactivated');
    }

    // Log successful login
    await this.loggerService.logAnalytics(
      'User logged in',
      user.id,
      user.role,
      { email: user.email },
    );

    return this.generateTokens(user);
  }

  async googleLogin(googleUser: GoogleUser): Promise<TokenResponse> {
    let user: User | null = await this.prisma.user.findUnique({
      where: { googleId: googleUser.googleId },
    });

    if (!user) {
      user = await this.prisma.user.findUnique({
        where: { email: googleUser.email },
      });

      if (user) {
        user = await this.prisma.user.update({
          where: { id: user.id },
          data: { googleId: googleUser.googleId, avatar: googleUser.avatar },
        });
      } else {
        user = await this.prisma.user.create({
          data: {
            email: googleUser.email,
            name: googleUser.name,
            googleId: googleUser.googleId,
            avatar: googleUser.avatar,
            role: UserRole.CUSTOMER as UserRole,
          },
        });
      }
    }

    // Log Google login
    await this.loggerService.logAnalytics(
      'User logged in via Google',
      user.id,
      user.role,
      { email: user.email, googleId: googleUser.googleId },
    );

    return this.generateTokens(user);
  }

  private generateTokens(user: User): TokenResponse {
    const payload = { 
      sub: user.id, 
      email: user.email, 
      role: String(user.role)
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const accessToken = this.jwtService.sign(payload as any, {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      expiresIn: this.configService.get<string>('JWT_EXPIRES_IN', '7d') as any,
    });

    return {
      access_token: accessToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
      },
    };
  }

  async validateUser(userId: string): Promise<UserResponse | null> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatar: true,
      },
    });

    return user;
  }
}

