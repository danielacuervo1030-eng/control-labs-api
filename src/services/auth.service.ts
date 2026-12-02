import bcrypt from 'bcryptjs';
import { UserRole } from '../auth/roles';
import { ILoginDTO } from '../Dtos/auth.dto';
import { generateToken } from '../auth/jwt';
import { DomainError } from '../errors/domain.error';
import { UserRepository } from '../repositories/user.repository';

export class AuthService {
  constructor(
    private readonly userRepository: UserRepository
  ) {}

  async login(input: ILoginDTO): Promise<string> {
    const email = input.email.trim().toLowerCase();

    const user = await this.userRepository.findByEmail(email);

    if (
      !user ||
      !user.activo ||
      !user.passwordHash ||
      !(await bcrypt.compare(input.password, user.passwordHash))
    ) {
      throw new DomainError(
        'UNAUTHORIZED',
        'Correo o contraseña incorrectos.'
      );
    }

    if (!Object.values(UserRole).includes(user.rol as UserRole)) {
      throw new DomainError(
        'UNAUTHORIZED',
        'Correo o contraseña incorrectos.'
      );
    }

    return generateToken({
      id: user.id,
      email: user.email,
      role: user.rol as UserRole
    });
  }
}