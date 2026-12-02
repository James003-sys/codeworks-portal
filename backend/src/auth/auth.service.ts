import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { Role } from '@prisma/client';

@Injectable()
export class AuthService {
  private readonly SALT_ROUNDS = 10;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    if(dto.role===Role.SCHOOL_ADMIN)throw new BadRequestException('Create school administrators through the school administrator onboarding form.');
    // Check for duplicate email
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email.trim().toLowerCase() },
    });

    if (existingUser) {
      throw new ConflictException('A user with this email already exists');
    }

    // Validate student-specific fields
    if (dto.role === Role.STUDENT) {
      if (!dto.schoolId || !dto.grade || !dto.guardianName || !dto.guardianEmail || !dto.guardianPhone) {
        throw new BadRequestException(
          'Student registration requires schoolId, grade, guardianName, guardianEmail, and guardianPhone',
        );
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(dto.password, this.SALT_ROUNDS);

    // Create user and role-specific profile in a transaction
    const user = await this.prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          name: dto.name,
          email: dto.email,
          password: hashedPassword,
          role: dto.role,
          phone: dto.phone,
        },
      });

      // Create Tutor profile
      if (dto.role === Role.TUTOR) {
        await tx.tutor.create({
          data: {
            userId: createdUser.id,
          },
        });
      }

      // Create Student profile
      if (dto.role === Role.STUDENT) {
        await tx.student.create({
          data: {
            userId: createdUser.id,
            schoolId: dto.schoolId!,
            grade: dto.grade!,
            guardianName: dto.guardianName!,
            guardianEmail: dto.guardianEmail!,
            guardianPhone: dto.guardianPhone!,
          },
        });
      }

      return createdUser;
    });

    // Generate JWT token
    const token = this.generateToken(user);

    return {
      accessToken: token,
      user: this.sanitizeUser(user),
    };
  }

  async login(dto: LoginDto) {
    const identifier = dto.email.trim().toLowerCase();
    const user = identifier.includes('@')
      ? await this.prisma.user.findUnique({where:{email:identifier}})
      : (await this.prisma.student.findUnique({where:{username:identifier},include:{user:true}}))?.user;

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if(user.role===Role.SCHOOL_ADMIN){const school=user.managedSchoolId?await this.prisma.school.findUnique({where:{id:user.managedSchoolId},select:{activeStatus:true}}):null;if(school?.activeStatus!=='ACTIVE')throw new UnauthorizedException('School access is unavailable. Contact your platform administrator.');}

    // Verify password
    const isPasswordValid = await bcrypt.compare(dto.password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Generate JWT token
    const token = this.generateToken(user);

    return {
      accessToken: token,
      user: this.sanitizeUser(user),
    };
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        tutor: true,
        student: {
          include: {
            school: true,
          },
        },
      },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('User not found');
    }

    const { password: _, sessionVersion: _version, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  private generateToken(user: { id: string; email: string | null; role: Role; sessionVersion: number }): string {
    const payload = {
      sub: user.id,
      ver: user.sessionVersion,
      email: user.email,
      role: user.role,
    };
    return this.jwtService.sign(payload);
  }

  private sanitizeUser(user: { id: string; name: string; email: string | null; role: Role; phone?: string | null; avatarUrl?: string | null; createdAt: Date; updatedAt: Date; password?: string; sessionVersion?: number }) {
    const { password: _, sessionVersion: _version, ...sanitized } = user;
    return sanitized;
  }
}
