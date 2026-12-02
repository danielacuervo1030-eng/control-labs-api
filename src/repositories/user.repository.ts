
export interface UserRecord {
  id: string;
  email: string;
  passwordHash: string | null;
  rol: string;
  activo: boolean;
}

export interface UserRepository {
  findByEmail(email: string): Promise<UserRecord | null>;
  isActiveInstructor(id: string): Promise<boolean>;
}

