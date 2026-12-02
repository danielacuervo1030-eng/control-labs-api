
import jwt from 'jsonwebtoken';
import { AuthenticatedUser } from './authenticated-user';

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET || Buffer.byteLength(JWT_SECRET, 'utf8') < 32) {
  throw new Error('JWT_SECRET debe tener mínimo 32 bytes.');
}

const JWT_ISSUER = 'controllabs-api';
const JWT_AUDIENCE = 'controllabs-client';

export const generateToken = (user: AuthenticatedUser): string => {
  return jwt.sign(
    {
      email: user.email,
      role: user.role
    },
    JWT_SECRET,
    {
      subject: user.id,
      expiresIn: 900,
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      algorithm: 'HS256'
    }
  );
};

export const verifyToken = (token: string): AuthenticatedUser => {
  const decoded = jwt.verify(token, JWT_SECRET, {
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
    algorithms: ['HS256']
  });

  if (
    typeof decoded === 'string' ||
    !decoded.sub ||
    typeof decoded.email !== 'string' ||
    !Object.values(['ADMIN', 'GUARDA', 'INSTRUCTOR']).includes(decoded.role as string)
  ) {
    throw new Error('Token inválido.');
  }

  return {
    id: decoded.sub,
    email: decoded.email,
    role: decoded.role as AuthenticatedUser['role']
  };
};
