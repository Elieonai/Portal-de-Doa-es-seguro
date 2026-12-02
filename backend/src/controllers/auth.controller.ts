
import type { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { prisma } from '../config/database.js'
import jwt from 'jsonwebtoken'

// Validação dos dados de cadastro
const registerSchema = z.object({
  name: z.string().trim().min(3).max(100),

  email: z.string().trim().email().max(254)
    .transform((email) => email.toLowerCase()),

  password: z.string()
    .min(8, 'A senha deve ter pelo menos 8 caracteres.')
    .refine(
      (password) => Buffer.byteLength(password, 'utf8') <= 72,
      'A senha excede o tamanho permitido.'
    ),

  role: z.enum(['DONOR', 'BENEFICIARY']),
}).strict()

// Cadastro de usuários
export async function register(req: Request, res: Response) {
  try {
    const validation = registerSchema.safeParse(req.body)

    if (!validation.success) {
      return res.status(400).json({
        message: 'Dados de cadastro inválidos.',
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      })
    }

    const { name, email, password, role } = validation.data

    // Verificar se o e-mail já está cadastrado
    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      return res.status(409).json({
        message: 'Não foi possível cadastrar este e-mail.',
      })
    }

    // Proteger a senha com hash
    const passwordHash = await bcrypt.hash(password, 12)

    // Criar usuário e registro de auditoria
    const user = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          name,
          email,
          passwordHash,
          role,
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          createdAt: true,
        },
      })

      await tx.auditLog.create({
        data: {
          userId: newUser.id,
          action: 'USER_REGISTERED',
          details: 'Cadastro de novo usuário',
        },
      })

      return newUser
    })

    return res.status(201).json({
      message: 'Usuário cadastrado com sucesso.',
      user,
    })

  } catch (error) {
    // Tratar duplicidade mesmo em cadastros simultâneos
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'P2002'
    ) {
      return res.status(409).json({
        message: 'Não foi possível cadastrar este e-mail.',
      })
    }

    console.error('Falha interna no cadastro de usuário.')

    return res.status(500).json({
      message: 'Erro interno do servidor.',
    })
  }
}
export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        error: 'Informe o e-mail e a senha.',
      })
    }

    const user = await prisma.user.findUnique({
      where: {
        email: email.trim().toLowerCase(),
      },
    })

    if (!user) {
      return res.status(401).json({
        error: 'E-mail ou senha inválidos.',
      })
    }

    const passwordValid = await bcrypt.compare(
      password,
      user.passwordHash
    )

    if (!passwordValid || user.status !== 'ACTIVE') {
      return res.status(401).json({
        error: 'Credenciais inválidas ou conta indisponível.',
      })
    }

    const secret = process.env.JWT_SECRET

    if (!secret || secret.length < 32) {
      return res.status(500).json({
        error: 'Configuração de autenticação inválida.',
      })
    }

    const token = jwt.sign(
      {
        sub: user.id,
        role: user.role,
      },
      secret,
      {
        algorithm: 'HS256',
        expiresIn: '1h',
      }
    )

    return res.status(200).json({
      message: 'Login realizado com sucesso.',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    })
  } catch {
    return res.status(500).json({
      error: 'Erro interno ao realizar login.',
    })
  }
}
