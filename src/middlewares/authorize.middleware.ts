import { Request, Response, NextFunction } from 'express';
import { UserRole } from '../auth/roles';
import { DomainError } from '../errors/domain.error';

export const authorize = (...allowedRoles: UserRole[]) => {
  return (
    req: Request,
    _res: Response,
    next: NextFunction
  ): void => {
    if (!req.user) {
      next(
        new DomainError(
          'UNAUTHORIZED',
          'Debes iniciar sesión para acceder.'
        )
      );
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(
        new DomainError(
          'FORBIDDEN',
          'No tienes permisos para realizar esta acción.'
        )
      );
      return;
    }

    next();
  };
};