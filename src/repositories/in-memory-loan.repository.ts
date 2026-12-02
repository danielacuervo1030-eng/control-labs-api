import { randomUUID } from 'crypto';
import { ICreateLoanDTO } from '../Dtos/loan.dto';
import {
  Loan,
  LoanFilters,
  LoanRepository,
  LoanStatus
} from './loan.repository';

export class InMemoryLoanRepository implements LoanRepository {
  private loans = new Map<number, Loan>();
  private nextId = 1;

  async create(input: ICreateLoanDTO): Promise<Loan> {
    const loan: Loan = {
      ...input,
      id: this.nextId++,
      estado: 'PENDIENTE_APROBACION',
      createdAt: new Date().toISOString(),
      acceptedAt: null
    };

    this.loans.set(loan.id, loan);

    return loan;
  }

  async findAll(filters?: LoanFilters): Promise<Loan[]> {
    const loans = Array.from(this.loans.values());

    if (!filters?.roomId) {
      return loans;
    }

    return loans.filter(
      (loan) => loan.roomId === filters.roomId
    );
  }

  async findById(id: number): Promise<Loan | null> {
    return this.loans.get(id) ?? null;
  }

  async updateStatus(
    id: number,
    expectedStatus: LoanStatus,
    status: LoanStatus
  ): Promise<Loan | null> {
    const loan = this.loans.get(id);

    if (!loan || loan.estado !== expectedStatus) {
      return null;
    }

    const updatedLoan: Loan = {
      ...loan,
      estado: status,
      acceptedAt: new Date().toISOString()
    };

    this.loans.set(id, updatedLoan);

    return updatedLoan;
  }
}