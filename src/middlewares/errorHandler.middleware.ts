import { Request, Response, NextFunction } from 'express';
import { DomainError } from '../errors/domain.error';

const domainErrorStatus: Record<DomainError['code'], number> = {
  VALIDATION_ERROR: 400,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403
};

export const globalErrorHandler = (
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (error instanceof DomainError) {
    res.status(domainErrorStatus[error.code]).json({
      success: false,
      error: error.message
    });
    return;
  }

  const message =
    error instanceof Error
      ? error.message
      : 'Error interno del servidor';

  res.status(500).json({
    success: false,
    error: message
  });
};