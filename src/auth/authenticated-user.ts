
import { UserRole } from './roles';

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: UserRole;
}
