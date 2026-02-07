import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminExists = await prisma.user.findUnique({
    where: { email: 'admin@bar.com' },
  });

  if (!adminExists) {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await prisma.user.create({
      data: {
        email: 'admin@bar.com',
        password: hashedPassword,
        name: 'Administrador',
        role: 'ADMIN',
      },
    });
    console.log('Usuario administrador creado: admin@bar.com / admin123');
  } else {
    console.log('Usuario administrador ya existe');
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
