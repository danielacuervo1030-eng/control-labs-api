import { Request, Response, NextFunction } from 'express';
import { DomainError } from '../errors/domain.error';

const domainErrorStatus: Record<DomainError['code'], number> = {
  VALIDATION_ERROR: 400,
  NOT_FOUND: 404,
  CONFLICT: 409
};

export const globalErrorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error(error);

  if (error instanceof DomainError) {
    res.status(domainErrorStatus[error.code]).json({
      success: false,
      error: error.message,
      code: error.code
    });
    return;
  }

  if (
    error instanceof SyntaxError &&
    'body' in error
  ) {
    res.status(400).json({
      success: false,
      error: 'El formato del JSON enviado no es válido.'
    });
    return;
  }

  res.status(500).json({
    success: false,
    error: 'Error interno del servidor.'
  });
};