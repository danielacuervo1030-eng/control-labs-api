import { Router } from 'express';
import { LoanController } from '../controllers/loan.controller';
import { validateLoanPayload } from '../middlewares/validateLoan.middleware';
import { authenticate } from '../middlewares/authenticate.middleware';
import { authorize } from '../middlewares/authorize.middleware';
import { UserRole } from '../auth/roles';

const router = Router();

// Todas las rutas requieren autenticación
router.use(authenticate);

// Crear préstamo: solo GUARDA
router.post(
  '/',
  authorize(UserRole.GUARDA),
  validateLoanPayload,
  LoanController.createLoan
);

// Consultar préstamos: usuarios autenticados
router.get('/search', LoanController.getLoansByFilter);

// Aceptar préstamo: solo INSTRUCTOR
router.put(
  '/:id/accept',
  authorize(UserRole.INSTRUCTOR),
  LoanController.acceptLoanInventory
);

// Consultar préstamo por ID: usuarios autenticados
router.get('/:id', LoanController.getLoanById);

export default router;