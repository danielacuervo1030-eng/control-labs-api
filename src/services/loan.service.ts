import { ICreateLoanDTO } from '../Dtos/loan.dto';
import { DomainError } from '../errors/domain.error';
import {
  Loan,
  LoanFilters,
  LoanRepository
} from '../repositories/loan.repository';

const isUuid = (value: string): boolean =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

export class LoanService {
  constructor(
    private readonly loanRepository: LoanRepository
  ) {}

  async createLoan(input: ICreateLoanDTO): Promise<Loan> {
    if (
      !Number.isInteger(input.numeroPc) ||
      input.numeroPc <= 0
    ) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El número de PC debe ser un entero mayor que cero.'
      );
    }

    const normalizedInput: ICreateLoanDTO = {
      ...input,
      roomId: input.roomId.toLowerCase(),
      instructorId: input.instructorId.toLowerCase(),
      guardaId: input.guardaId.toLowerCase()
    };

    return this.loanRepository.create(normalizedInput);
  }

  async getLoans(filters?: LoanFilters): Promise<Loan[]> {
    if (filters?.roomId && !isUuid(filters.roomId)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El identificador del aula no es válido.'
      );
    }

    const normalizedFilters = filters?.roomId
      ? { roomId: filters.roomId.toLowerCase() }
      : undefined;

    return this.loanRepository.findAll(normalizedFilters);
  }

  async getLoanDetail(id: number): Promise<Loan> {
    if (!Number.isInteger(id) || id <= 0) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El identificador del préstamo debe ser un entero positivo.'
      );
    }

    const loan = await this.loanRepository.findById(id);

    if (!loan) {
      throw new DomainError(
        'NOT_FOUND',
        'El préstamo solicitado no existe.'
      );
    }

    return loan;
  }

  async acceptLoan(id: number): Promise<Loan> {
    if (!Number.isInteger(id) || id <= 0) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El identificador del préstamo debe ser un entero positivo.'
      );
    }

    const updatedLoan = await this.loanRepository.updateStatus(
      id,
      'PENDIENTE_APROBACION',
      'APROBADO_Y_FIRMADO'
    );

    if (updatedLoan) {
      return updatedLoan;
    }

    const existingLoan = await this.loanRepository.findById(id);

    if (!existingLoan) {
      throw new DomainError(
        'NOT_FOUND',
        'El préstamo solicitado no existe.'
      );
    }

    throw new DomainError(
      'CONFLICT',
      'El préstamo ya fue aprobado anteriormente.'
    );
  }
}