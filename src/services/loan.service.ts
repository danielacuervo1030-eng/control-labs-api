import { PrismaUserRepository } from '../repositories/prisma-user.repository';
import { ICreateLoanDTO } from '../Dtos/loan.dto';
import { DomainError } from '../errors/domain.error';
import { AuthenticatedUser } from '../auth/authenticated-user';
import { UserRole } from '../auth/roles';
import {
  Loan,
  LoanFilters,
  LoanRepository
} from '../repositories/loan.repository';

const isUuid = (value: string): boolean =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

export class LoanService {
  constructor(
  private readonly loanRepository: LoanRepository,
  private readonly userRepository: PrismaUserRepository
) {}

  async createLoan(
    input: ICreateLoanDTO,
    user: AuthenticatedUser
  ): Promise<Loan> {
    if (user.role !== UserRole.GUARDA) {
      throw new DomainError(
        'FORBIDDEN',
        'Solo un guarda puede crear préstamos.'
      );
    }

    if (
      !Number.isInteger(input.numeroPc) ||
      input.numeroPc <= 0
    ) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El número de PC debe ser un entero mayor que cero.'
      );
    }

    const instructorActivo = await this.userRepository.isActiveInstructor(
  input.instructorId
);

if (!instructorActivo) {
  throw new DomainError(
    'VALIDATION_ERROR',
    'El instructor no existe o no está activo.'
  );
}

    const normalizedInput: ICreateLoanDTO = {
      ...input,
      roomId: input.roomId.toLowerCase(),
      instructorId: input.instructorId.toLowerCase(),
      guardaId: user.id.toLowerCase()
    };

    return this.loanRepository.create(normalizedInput);
  }

  async getLoans(
    filters: LoanFilters | undefined,
    user: AuthenticatedUser
  ): Promise<Loan[]> {
    if (filters?.roomId && !isUuid(filters.roomId)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El identificador del aula no es válido.'
      );
    }

    const normalizedFilters: LoanFilters = {
      ...(filters?.roomId
        ? { roomId: filters.roomId.toLowerCase() }
        : {}),
      ...(user.role === UserRole.GUARDA
        ? { guardaId: user.id }
        : {}),
      ...(user.role === UserRole.INSTRUCTOR
        ? { instructorId: user.id }
        : {})
    };

    return this.loanRepository.findAll(normalizedFilters);
  }

  async getLoanDetail(
    id: number,
    user: AuthenticatedUser
  ): Promise<Loan> {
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

    if (
      user.role === UserRole.GUARDA &&
      loan.guardaId.toLowerCase() !== user.id.toLowerCase()
    ) {
      throw new DomainError('FORBIDDEN', 'No puedes consultar este préstamo.');
    }

    if (
      user.role === UserRole.INSTRUCTOR &&
      loan.instructorId.toLowerCase() !== user.id.toLowerCase()
    ) {
      throw new DomainError('FORBIDDEN', 'No puedes consultar este préstamo.');
    }

    return loan;
  }

  async acceptLoan(
    id: number,
    user: AuthenticatedUser
  ): Promise<Loan> {
    if (user.role !== UserRole.INSTRUCTOR) {
      throw new DomainError(
        'FORBIDDEN',
        'Solo un instructor puede aceptar préstamos.'
      );
    }

    const loan = await this.getLoanDetail(id, user);

    const updatedLoan = await this.loanRepository.updateStatus(
      id,
      'PENDIENTE_APROBACION',
      'APROBADO_Y_FIRMADO'
    );

    if (updatedLoan) {
      return updatedLoan;
    }

    if (!loan) {
      throw new DomainError('NOT_FOUND', 'El préstamo no existe.');
    }

    throw new DomainError(
      'CONFLICT',
      'El préstamo ya fue aprobado anteriormente.'
    );
  }
}