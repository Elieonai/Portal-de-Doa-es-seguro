import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { prisma } from '../config/database.js'

async function resetAdminPassword() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD

  if (!email || !password) {
    throw new Error(
      'Configure ADMIN_EMAIL e ADMIN_PASSWORD no arquivo .env.'
    )
  }

  if (password.length < 12) {
    throw new Error(
      'A senha deve possuir pelo menos 12 caracteres.'
    )
  }

  if (Buffer.byteLength(password, 'utf8') > 72) {
    throw new Error(
      'A senha não pode ultrapassar 72 bytes.'
    )
  }

  const admin = await prisma.user.findUnique({
    where: { email },
  })

  if (!admin) {
    throw new Error('Administrador não encontrado.')
  }

  if (admin.role !== 'ADMIN') {
    throw new Error(
      'O usuário informado não é um administrador.'
    )
  }

  const passwordHash = await bcrypt.hash(password, 12)

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: admin.id },
      data: { passwordHash },
    })

    await tx.auditLog.create({
      data: {
        userId: admin.id,
        action: 'ADMIN_PASSWORD_RESET',
        details: 'Senha administrativa redefinida por script local.',
      },
    })
  })

  console.log('Senha administrativa alterada com sucesso!')
  console.log(`Administrador: ${admin.email}`)
}

resetAdminPassword()
  .catch((error) => {
    console.error('Erro:', error.message)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })