import { prisma } from '../database/prisma';
import { ICreateLoanDTO } from '../Dtos/loan.dto';
import {
  Loan,
  LoanFilters,
  LoanRepository,
  LoanStatus
} from './loan.repository';

export class PrismaLoanRepository implements LoanRepository {

  async create(input: ICreateLoanDTO): Promise<Loan> {
    const loan = await prisma.loan.create({
      data: {
        ...input,
        estado: 'PENDIENTE_APROBACION'
      }
    });

    return {
      ...loan,
      estado: loan.estado as LoanStatus,
      createdAt: loan.createdAt.toISOString(),
      acceptedAt: loan.acceptedAt?.toISOString() ?? null
    };
  }

  async findAll(filters?: LoanFilters): Promise<Loan[]> {
    const loans = await prisma.loan.findMany({
      where: {
        ...(filters?.roomId && {
          roomId: filters.roomId
        }),
        ...(filters?.guardaId && {
          guardaId: filters.guardaId
        }),
        ...(filters?.instructorId && {
          instructorId: filters.instructorId
        })
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return loans.map((loan) => ({
      ...loan,
      estado: loan.estado as LoanStatus,
      createdAt: loan.createdAt.toISOString(),
      acceptedAt: loan.acceptedAt?.toISOString() ?? null
    }));
  }

  async findById(id: number): Promise<Loan | null> {
    const loan = await prisma.loan.findUnique({
      where: { id }
    });

    if (!loan) {
      return null;
    }

    return {
      ...loan,
      estado: loan.estado as LoanStatus,
      createdAt: loan.createdAt.toISOString(),
      acceptedAt: loan.acceptedAt?.toISOString() ?? null
    };
  }

  async updateStatus(
    id: number,
    expectedStatus: LoanStatus,
    status: LoanStatus
  ): Promise<Loan | null> {
    const result = await prisma.loan.updateMany({
      where: {
        id,
        estado: expectedStatus
      },
      data: {
        estado: status,
        acceptedAt: new Date()
      }
    });

    if (result.count === 0) {
      return null;
    }

    return this.findById(id);
  }
}