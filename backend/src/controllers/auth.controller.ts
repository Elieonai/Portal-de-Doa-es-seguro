
import type { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { prisma } from '../config/database.js'
import jwt from 'jsonwebtoken'
import { verifyProfilePassword } from '../utils/profileRateLimit.js'

// ==========================================
// VALIDAÇÃO DOS DADOS DE CADASTRO
// ==========================================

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

// ==========================================
// VALIDAÇÃO DA ATUALIZAÇÃO DO PERFIL
// ==========================================

const updateProfileSchema = z.object({
  name: z.string()
    .trim()
    .min(3, 'O nome deve ter pelo menos 3 caracteres.')
    .max(100, 'O nome deve ter até 100 caracteres.'),

  email: z.string()
    .trim()
    .email('Informe um e-mail válido.')
    .max(254)
    .transform((email) => email.toLowerCase()),

  currentPassword: z.string()
    .min(1, 'Informe sua senha atual.')
    .refine(
      (password) => Buffer.byteLength(password, 'utf8') <= 72,
      'A senha excede o tamanho permitido.'
    ),
}).strict()

// ==========================================
// CADASTRO DE USUÁRIOS
// ==========================================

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

    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      return res.status(409).json({
        message: 'Não foi possível cadastrar este e-mail.',
      })
    }

    const passwordHash = await bcrypt.hash(password, 12)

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

// ==========================================
// LOGIN DE USUÁRIOS
// ==========================================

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

// ==========================================
// ATUALIZAÇÃO DO PRÓPRIO PERFIL
// ==========================================

export async function updateProfile(
  req: Request,
  res: Response
) {
  try {
    const authenticatedUser = res.locals.user

    if (!authenticatedUser?.id) {
      return res.status(401).json({
        message: 'Usuário não autenticado.',
      })
    }

    const validation = updateProfileSchema.safeParse(req.body)

    if (!validation.success) {
      return res.status(400).json({
        message: 'Dados do perfil inválidos.',
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      })
    }

    const { name, email, currentPassword } = validation.data

    const user = await prisma.user.findUnique({
      where: {
        id: authenticatedUser.id,
      },
    })

    if (!user || user.status !== 'ACTIVE') {
      return res.status(401).json({
        message: 'Usuário indisponível.',
      })
    }

    if (
      user.role !== 'DONOR' &&
      user.role !== 'BENEFICIARY' &&
      user.role !== 'ADMIN'
    ) {
      return res.status(403).json({
        message: 'Você não possui permissão para esta operação.',
      })
    }

    // ==========================================
    // CONFIRMAÇÃO DE SENHA COM RATE LIMITING
    // ==========================================

    const passwordResult = await verifyProfilePassword(
      user.id,
      currentPassword,
      user.passwordHash
    )

    // Bloqueio temporário por excesso de tentativas
    if (passwordResult.status === 'BLOCKED') {
      const retryAfter = passwordResult.retryAfter

      const remainingMinutes = Math.max(
        1,
        Math.ceil(retryAfter / 60)
      )

      res.setHeader(
        'Retry-After',
        String(retryAfter)
      )

      return res.status(429).json({
        message:
          `Muitas tentativas incorretas. ` +
          `Tente novamente em aproximadamente ` +
          `${remainingMinutes} minuto(s).`,

        code: 'PROFILE_RATE_LIMITED',
        retryAfter,
        remainingAttempts: 0,
      })
    }

    // Senha incorreta com tentativas restantes
    if (passwordResult.status === 'INVALID') {
      return res.status(403).json({
        message:
          `A senha atual está incorreta. ` +
          `Tentativas restantes: ` +
          `${passwordResult.remainingAttempts}.`,

        code: 'INVALID_CURRENT_PASSWORD',
        remainingAttempts: passwordResult.remainingAttempts,
      })
    }

    // ==========================================
    // VERIFICAR DISPONIBILIDADE DO E-MAIL
    // ==========================================

    // Proteger o e-mail de acesso administrativo.
    if (user.role === 'ADMIN' && email !== user.email) {
      return res.status(403).json({
        message: 'A alteração do e-mail administrativo não está disponível.',
      })
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (existingUser && existingUser.id !== user.id) {
      return res.status(409).json({
        message: 'Não foi possível utilizar este e-mail.',
      })
    }

    // Identificar quais campos foram alterados
    const changedFields: string[] = []

    if (name !== user.name) {
      changedFields.push('name')
    }

    if (email !== user.email) {
      changedFields.push('email')
    }

    // Evitar atualizações desnecessárias
    if (changedFields.length === 0) {
      return res.status(200).json({
        message: 'Nenhuma alteração foi identificada.',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.status,
          updatedAt: user.updatedAt,
        },
      })
    }

    // ==========================================
    // ATUALIZAR PERFIL E REGISTRAR AUDITORIA
    // ==========================================

    const updatedUser = await prisma.$transaction(async (tx) => {
      const result = await tx.user.updateMany({
        where: {
          id: user.id,
          status: 'ACTIVE',
          role: user.role,
          passwordHash: user.passwordHash,
          updatedAt: user.updatedAt,
        },
        data: {
          name,
          email,
        },
      })

      if (result.count !== 1) {
        return null
      }

      const updated = await tx.user.findUniqueOrThrow({
        where: {
          id: user.id,
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          updatedAt: true,
        },
      })

      await tx.auditLog.create({
        data: {
          userId: user.id,
          action: 'USER_PROFILE_UPDATED',
          details: JSON.stringify({
            changedFields,
          }),
        },
      })

      return updated
    })

    if (!updatedUser) {
      return res.status(409).json({
        message:
          'A conta foi modificada. ' +
          'Atualize os dados e tente novamente.',
      })
    }

    return res.status(200).json({
      message: 'Perfil atualizado com sucesso.',
      user: updatedUser,
    })

  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'P2002'
    ) {
      return res.status(409).json({
        message: 'Não foi possível utilizar este e-mail.',
      })
    }

    console.error('Falha interna na atualização do perfil.')

    return res.status(500).json({
      message: 'Erro interno ao atualizar o perfil.',
    })
  }
}
