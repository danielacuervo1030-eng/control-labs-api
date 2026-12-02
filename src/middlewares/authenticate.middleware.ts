import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../auth/jwt';
import { DomainError } from '../errors/domain.error';

declare global {
  namespace Express {
    interface Request {
      user?: import('../auth/authenticated-user').AuthenticatedUser;
    }
  }
}

export const authenticate = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith('Bearer ')) {
      throw new DomainError(
        'UNAUTHORIZED',
        'Token de autenticación requerido.'
      );
    }

    const token = authorization.substring(7);

    req.user = verifyToken(token);

    next();
  } catch {
    next(
      new DomainError(
        'UNAUTHORIZED',
        'Token inválido o expirado.'
      )
    );
  }
};