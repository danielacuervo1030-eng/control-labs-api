import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticate } from '../middlewares/authenticate.middleware';

const router = Router();

// Inicio de sesión: ruta pública
router.post('/login', AuthController.login);

// Consultar usuario autenticado: requiere JWT
router.get('/me', authenticate, AuthController.getMe);

export default router;