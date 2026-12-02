import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { createInterface } from 'readline/promises';
import { stdin, stdout } from 'process';

const prisma = new PrismaClient();
const rl = createInterface({ input: stdin, output: stdout });

async function main() {
  const email = (await rl.question('Correo del ADMIN: '))
    .trim()
    .toLowerCase();

  const password = await rl.question('Contraseña del ADMIN: ');

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('El correo no tiene un formato válido.');
  }

  if (!password || Buffer.byteLength(password, 'utf8') > 72) {
    throw new Error('La contraseña debe tener entre 1 y 72 bytes.');
  }

  const existing = await prisma.user.findUnique({
    where: { email }
  });

  if (existing) {
    throw new Error('Ya existe un usuario con ese correo.');
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      rol: 'ADMIN',
      activo: true
    }
  });

  console.log('Usuario ADMIN creado correctamente.');
  console.log('ID:', user.id);
  console.log('Correo:', user.email);
  console.log('Rol:', user.rol);
}

main()
  .catch((error) => {
    console.error('No se pudo crear el usuario:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    rl.close();
    await prisma.$disconnect();
  });
