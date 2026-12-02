
import { prisma } from '../database/prisma';
import {
  UserRecord,
  UserRepository
} from './user.repository';

export class PrismaUserRepository implements UserRepository {
  async findByEmail(email: string): Promise<UserRecord | null> {
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
      passwordHash: user.passwordHash,
      rol: user.rol,
      activo: user.activo
    };
  }

  async isActiveInstructor(id: string): Promise<boolean> {
    const instructor = await prisma.user.findFirst({
      where: {
        id,
        rol: 'INSTRUCTOR',
        activo: true
      },
      select: {
        id: true
      }
    });

    return instructor !== null;
  }
}

