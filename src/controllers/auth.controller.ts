import { Request, Response, NextFunction } from 'express';
import { authService } from '../container';
import { DomainError } from '../errors/domain.error';

export class AuthController {
  static async login(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { email, password } = req.body;

      if (
        typeof email !== 'string' ||
        typeof password !== 'string' ||
        !email.trim() ||
        !password ||
        Buffer.byteLength(password, 'utf8') > 72
      ) {
        throw new DomainError(
          'VALIDATION_ERROR',
          'Debes proporcionar un correo y una contraseña válidos.'
        );
      }

      const accessToken = await authService.login({
        email,
        password
      });

      res.status(200).json({
        success: true,
        data: {
          accessToken,
          tokenType: 'Bearer',
          expiresIn: 900
        }
      });
    } catch (error) {
      next(error);
    }
  }

  static getMe(
    req: Request,
    res: Response,
    next: NextFunction
  ): void {
    try {
      if (!req.user) {
        throw new DomainError(
          'UNAUTHORIZED',
          'Debes iniciar sesión.'
        );
      }

      res.status(200).json({
        success: true,
        data: {
          id: req.user.id,
          email: req.user.email,
          role: req.user.role
        }
      });
    } catch (error) {
      next(error);
    }
  }
}