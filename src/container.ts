import { PrismaLoanRepository } from './repositories/prisma-loan.repository';
import { LoanService } from './services/loan.service';

const loanRepository = new PrismaLoanRepository();

export const loanService = new LoanService(loanRepository);