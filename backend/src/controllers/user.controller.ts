
import type { Request, Response } from 'express'
import { prisma } from '../config/database.js'

// Campos permitidos na consulta de usuários
// Não retornar senhas ou hashes
const userSelect = {
    id: true,
    name: true,
    email: true,
    role: true,
    status: true,
    createdAt: true,
    updatedAt: true,
} as const

// ==========================================
// LISTAR TODOS OS USUÁRIOS
// ==========================================

export async function getAllUsers(
    _req: Request,
    res: Response
) {
    try {
        const users = await prisma.user.findMany({
            select: userSelect,
            orderBy: {
                createdAt: 'desc',
            },
        })

        return res.status(200).json(users)
    } catch (error) {
        console.error('Erro ao listar usuários:', error)

        return res.status(500).json({
            error: 'Não foi possível listar os usuários.',
        })
    }
}

// ==========================================
// ALTERAR STATUS DO USUÁRIO
// ==========================================

export async function updateUserStatus(
    req: Request,
    res: Response
) {
    try {
        const adminId = res.locals.user.id
        const { id } = req.params
        const { status } = req.body ?? {}

        // Validar identificador
        if (typeof id !== 'string' || !id.trim()) {
            return res.status(400).json({
                error: 'Identificador de usuário inválido.',
            })
        }

        // Validar status
        if (
            status !== 'ACTIVE' &&
            status !== 'INACTIVE' &&
            status !== 'BLOCKED'
        ) {
            return res.status(400).json({
                error: 'Status de usuário inválido.',
            })
        }

        // Impedir alteração da própria conta
        if (id === adminId) {
            return res.status(403).json({
                error: 'Você não pode alterar o status da própria conta.',
            })
        }

        // Atualizar usuário e registrar auditoria
        const result = await prisma.$transaction(
            async (tx) => {
                const user = await tx.user.findUnique({
                    where: { id },
                    select: userSelect,
                })

                if (!user) {
                    return {
                        outcome: 'NOT_FOUND' as const,
                    }
                }

                // Proteger contas administrativas
                if (user.role === 'ADMIN') {
                    return {
                        outcome: 'FORBIDDEN' as const,
                    }
                }

                // Evitar alterações desnecessárias
                if (user.status === status) {
                    return {
                        outcome: 'UNCHANGED' as const,
                        user,
                    }
                }

                const updatedUser = await tx.user.update({
                    where: { id },
                    data: { status },
                    select: userSelect,
                })

                // Registrar evento de auditoria
                await tx.auditLog.create({
                    data: {
                        userId: adminId,
                        action: 'USER_STATUS_UPDATED',
                        details: JSON.stringify({
                            targetUserId: user.id,
                            previousStatus: user.status,
                            newStatus: status,
                        }),
                    },
                })

                return {
                    outcome: 'UPDATED' as const,
                    user: updatedUser,
                }
            },
            {
                isolationLevel: 'Serializable',
            }
        )

        if (result.outcome === 'NOT_FOUND') {
            return res.status(404).json({
                error: 'Usuário não encontrado.',
            })
        }

        if (result.outcome === 'FORBIDDEN') {
            return res.status(403).json({
                error: 'Não é permitido alterar o status de contas administrativas.',
            })
        }

        if (result.outcome === 'UNCHANGED') {
            return res.status(200).json({
                message: 'O usuário já possui esse status.',
                user: result.user,
            })
        }

        return res.status(200).json({
            message: 'Status do usuário atualizado com sucesso.',
            user: result.user,
        })
    } catch (error) {
        if (
            typeof error === 'object' &&
            error !== null &&
            'code' in error &&
            error.code === 'P2034'
        ) {
            return res.status(409).json({
                error: 'Conflito de atualização. Tente novamente.',
            })
        }

        console.error('Erro ao atualizar usuário:', error)

        return res.status(500).json({
            error: 'Não foi possível atualizar o usuário.',
        })
    }
}
