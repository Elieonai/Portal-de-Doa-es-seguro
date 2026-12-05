import type { Request, Response } from 'express'
import { prisma } from '../config/database.js'

// ==========================================
// LISTAR REGISTROS DE AUDITORIA
// ==========================================

export async function getAllAuditLogs(
    req: Request,
    res: Response
) {
    try {
        // Proteção adicional de acesso administrativo
        if (res.locals.user?.role !== 'ADMIN') {
            return res.status(403).json({
                error: 'Você não possui permissão para acessar este recurso.',
            })
        }

        // Limite de registros por consulta
        const limit = Number(req.query.limit ?? 100)

        if (
            !Number.isInteger(limit) ||
            limit < 1 ||
            limit > 500
        ) {
            return res.status(400).json({
                error: 'O limite deve estar entre 1 e 500 registros.',
            })
        }

        // Consultar registros de auditoria
        const auditLogs = await prisma.auditLog.findMany({
            take: limit,

            orderBy: [
                { createdAt: 'desc' },
                { id: 'desc' },
            ],

            select: {
                id: true,
                userId: true,
                action: true,
                details: true,
                createdAt: true,

                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true,
                    },
                },
            },
        })

        return res.status(200).json(auditLogs)

    } catch (error) {
        console.error(
            'Erro ao consultar registros de auditoria:',
            error
        )

        return res.status(500).json({
            error: 'Não foi possível consultar os registros de auditoria.',
        })
    }
}