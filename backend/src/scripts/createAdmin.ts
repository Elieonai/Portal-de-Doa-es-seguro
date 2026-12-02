import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { prisma } from '../config/database.js'

async function createAdmin() {
  const name = process.env.ADMIN_NAME?.trim()
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD

  if (!name || !email || !password) {
    throw new Error(
      'Configure ADMIN_NAME, ADMIN_EMAIL e ADMIN_PASSWORD.'
    )
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Informe um e-mail válido.')
  }

  if (password.length < 12) {
    throw new Error(
      'A senha do administrador deve possuir pelo menos 12 caracteres.'
    )
  }

  if (Buffer.byteLength(password, 'utf8') > 72) {
    throw new Error('A senha não pode ultrapassar 72 bytes.')
  }

  const existingUser = await prisma.user.findUnique({
    where: { email },
  })

  if (existingUser) {
    throw new Error(
      'Já existe um usuário cadastrado com esse e-mail.'
    )
  }

  const passwordHash = await bcrypt.hash(password, 12)

  const admin = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: 'ADMIN',
        status: 'ACTIVE',
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
      },
    })

    await tx.auditLog.create({
      data: {
        userId: user.id,
        action: 'ADMIN_CREATED',
        details: 'Conta administrativa criada por script local.',
      },
    })

    return user
  })

  console.log('Administrador criado com sucesso!')
  console.table(admin)
}

createAdmin()
  .catch((error) => {
    console.error('Erro ao criar administrador:', error.message)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })