import type { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { prisma } from '../config/database.js'

export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const authorization = req.headers.authorization

  if (!authorization) {
    return res.status(401).json({
      error: 'Token de autenticação não informado.',
    })
  }

  const parts = authorization.split(' ')

  if (
    parts.length !== 2 ||
    parts[0] !== 'Bearer' ||
    !parts[1]
  ) {
    return res.status(401).json({
      error: 'Formato de token inválido.',
    })
  }

  const token = parts[1]
  const secret = process.env.JWT_SECRET

  if (!secret || secret.length < 32) {
    return res.status(500).json({
      error: 'Configuração de autenticação inválida.',
    })
  }

  let userId: string

  try {
    const decoded = jwt.verify(token, secret, {
      algorithms: ['HS256'],
    })

    if (
      typeof decoded === 'string' ||
      typeof decoded.sub !== 'string' ||
      typeof decoded.exp !== 'number'
    ) {
      return res.status(401).json({
        error: 'Token inválido.',
      })
    }

    userId = decoded.sub
  } catch {
    return res.status(401).json({
      error: 'Token inválido ou expirado.',
    })
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
      },
    })

    if (!user || user.status !== 'ACTIVE') {
      return res.status(401).json({
        error: 'Usuário indisponível.',
      })
    }

    res.locals.user = user

    return next()
  } catch {
    return res.status(500).json({
      error: 'Erro ao verificar autenticação.',
    })
  }
}