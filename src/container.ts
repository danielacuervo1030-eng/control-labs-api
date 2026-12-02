import { PrismaLoanRepository } from './repositories/prisma-loan.repository';
import { PrismaUserRepository } from './repositories/prisma-user.repository';
import { LoanService } from './services/loan.service';
import { AuthService } from './services/auth.service';

const loanRepository = new PrismaLoanRepository();
const userRepository = new PrismaUserRepository();

export const loanService = new LoanService(
  loanRepository,
  userRepository
);

export const authService = new AuthService(userRepository);