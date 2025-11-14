import { SetMetadata } from '@nestjs/common';
import { UserRole as PrismaUserRole } from '@prisma/client';

// Use Prisma's UserRole enum to avoid type mismatches
export { PrismaUserRole as UserRole };

export const ROLES_KEY = 'roles';
export const Roles = (...roles: PrismaUserRole[]) => SetMetadata(ROLES_KEY, roles);

