import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { RegisterData } from '@housing-listings/shared';
import { User, Landlord } from '@housing-listings/database/generated/client';
import * as bcrypt from 'bcryptjs';

type UserWithLandlord = User & { landlord?: Landlord | null };

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findByEmail(email: string): Promise<UserWithLandlord | null> {
    return this.prisma.user.findUnique({
      where: { email },
      include: {
        landlord: true,
      },
    });
  }

  async findById(id: string): Promise<UserWithLandlord | null> {
    return this.prisma.user.findUnique({
      where: { id },
      include: {
        landlord: true,
      },
    });
  }

  async create(registerData: RegisterData): Promise<UserWithLandlord> {
    const existingUser = await this.findByEmail(registerData.email);
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(registerData.password, 12);

    const user = await this.prisma.user.create({
      data: {
        email: registerData.email,
        passwordHash: hashedPassword,
        role: 'LANDLORD',
        landlord: {
          create: {
            displayName: registerData.displayName,
            firstName: registerData.firstName,
            lastName: registerData.lastName,
            phone: registerData.phone,
          },
        },
      },
      include: {
        landlord: true,
      },
    });

    return user;
  }

  async validatePassword(user: UserWithLandlord, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.passwordHash);
  }

  async updateLastLogin(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { lastLoginAt: new Date() },
    });
  }

  async updateProfile(userId: string, updateData: Partial<Landlord>): Promise<UserWithLandlord> {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: {
        landlord: {
          update: updateData,
        },
      },
      include: {
        landlord: true,
      },
    });
  }

  async deactivateUser(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { isActive: false },
    });
  }

  async verifyUser(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { isVerified: true },
    });
  }
}
