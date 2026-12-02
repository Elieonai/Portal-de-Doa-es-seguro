import type { Request, Response, NextFunction } from 'express'

type Role = 'DONOR' | 'BENEFICIARY' | 'ADMIN'

export function authorize(...allowedRoles: Role[]) {
  return (
    _req: Request,
    res: Response,
    next: NextFunction
  ) => {
    const user = res.locals.user

    if (!user) {
      return res.status(401).json({
        error: 'Usuário não autenticado.',
      })
    }

    if (!allowedRoles.includes(user.role)) {
      return res.status(403).json({
        error: 'Você não possui permissão para acessar este recurso.',
      })
    }

    next()
  }
}