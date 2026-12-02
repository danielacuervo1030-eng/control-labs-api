import { Request, Response, NextFunction } from 'express';
import { loanService } from '../container';
import { DomainError } from '../errors/domain.error';
import { LoanFilters } from '../repositories/loan.repository';

export class LoanController {
  static async createLoan(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.user) {
        throw new DomainError('UNAUTHORIZED', 'Debes iniciar sesión.');
      }

      const loan = await loanService.createLoan(req.body, req.user);

      res.status(201).json({
        success: true,
        message: 'Préstamo creado correctamente.',
        data: loan
      });
    } catch (error) {
      next(error);
    }
  }

  static async getLoansByFilter(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.user) {
        throw new DomainError('UNAUTHORIZED', 'Debes iniciar sesión.');
      }

      const roomId = req.query.roomId;

      if (roomId !== undefined && typeof roomId !== 'string') {
        throw new DomainError(
          'VALIDATION_ERROR',
          'El identificador del aula no es válido.'
        );
      }

      const filters: LoanFilters = roomId ? { roomId } : {};

      const loans = await loanService.getLoans(filters, req.user);

      res.status(200).json({
        success: true,
        data: loans
      });
    } catch (error) {
      next(error);
    }
  }

  static async getLoanById(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.user) {
        throw new DomainError('UNAUTHORIZED', 'Debes iniciar sesión.');
      }

      const id = Number(req.params.id);
      const loan = await loanService.getLoanDetail(id, req.user);

      res.status(200).json({
        success: true,
        data: loan
      });
    } catch (error) {
      next(error);
    }
  }

  static async acceptLoanInventory(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.user) {
        throw new DomainError('UNAUTHORIZED', 'Debes iniciar sesión.');
      }

      const id = Number(req.params.id);
      const loan = await loanService.acceptLoan(id, req.user);

      res.status(200).json({
        success: true,
        message: 'Préstamo aprobado correctamente.',
        data: loan
      });
    } catch (error) {
      next(error);
    }
  }
}