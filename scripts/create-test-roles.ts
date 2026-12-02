import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { createInterface } from 'readline/promises';
import { stdin, stdout } from 'process';

const prisma = new PrismaClient();
const rl = createInterface({ input: stdin, output: stdout });

async function crearUsuario(rol: 'GUARDA' | 'INSTRUCTOR') {
  const email = (await rl.question(`Correo del ${rol}: `)).trim().toLowerCase();
  const password = await rl.question(`Contraseña temporal del ${rol}: `);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error(`Correo inválido para ${rol}.`);
  }

  if (!password || Buffer.byteLength(password, 'utf8') > 72) {
    throw new Error('La contraseña debe tener entre 1 y 72 bytes.');
  }

  const existente = await prisma.user.findUnique({ where: { email } });
  if (existente) throw new Error(`Ya existe el correo ${email}.`);

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { email, passwordHash, rol, activo: true }
  });

  console.log(`${rol} creado. ID: ${user.id}`);
}

async function main() {
  await crearUsuario('GUARDA');
  await crearUsuario('INSTRUCTOR');
}

main()
  .catch((error) => {
    console.error('Error:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    rl.close();
    await prisma.$disconnect();
  });
