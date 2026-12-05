
import type { Request, Response } from 'express'
import { z } from 'zod'
import { prisma } from '../config/database.js'

// ==========================================
// VALIDAÇÃO DOS DADOS
// ==========================================

const createHelpRequestSchema = z.object({
    category: z.enum([
        'Cesta básica',
        'Material escolar',
        'Itens de higiene',
        'Roupas e agasalhos',
        'Outros',
    ]),

    description: z.string().trim().min(10).max(500),
}).strict()

const updateStatusSchema = z.object({
    status: z.enum([
        'APPROVED',
        'REJECTED',
        'DELIVERED',
    ]),
}).strict()

// ==========================================
// CRIAR SOLICITAÇÃO DE AJUDA
// ==========================================

export async function createHelpRequest(
    req: Request,
    res: Response
) {
    try {
        const beneficiaryId = res.locals.user.id

        const validation =
            createHelpRequestSchema.safeParse(req.body)

        if (!validation.success) {
            return res.status(400).json({
                error: 'Dados da solicitação inválidos.',
                errors: validation.error.issues.map((issue) => ({
                    field: issue.path.join('.'),
                    message: issue.message,
                })),
            })
        }

        const { category, description } = validation.data

        const helpRequest = await prisma.$transaction(
            async (tx) => {
                const newRequest = await tx.helpRequest.create({
                    data: {
                        beneficiaryId,
                        category,
                        description,
                        status: 'PENDING',
                    },
                })

                await tx.auditLog.create({
                    data: {
                        userId: beneficiaryId,
                        action: 'HELP_REQUEST_CREATED',
                        details: JSON.stringify({
                            requestId: newRequest.id,
                            category: newRequest.category,
                            status: newRequest.status,
                        }),
                    },
                })

                return newRequest
            }
        )

        return res.status(201).json({
            message: 'Solicitação de ajuda registrada com sucesso.',
            helpRequest,
        })
    } catch {
        console.error('Falha ao criar solicitação de ajuda.')

        return res.status(500).json({
            error: 'Erro interno ao registrar solicitação.',
        })
    }
}

// ==========================================
// LISTAR SOLICITAÇÕES DO BENEFICIÁRIO
// ==========================================

export async function getMyHelpRequests(
    _req: Request,
    res: Response
) {
    try {
        const beneficiaryId = res.locals.user.id

        const helpRequests = await prisma.helpRequest.findMany({
            where: {
                beneficiaryId,
            },

            orderBy: {
                createdAt: 'desc',
            },
        })

        return res.status(200).json(helpRequests)
    } catch {
        console.error('Falha ao consultar solicitações.')

        return res.status(500).json({
            error: 'Erro ao consultar suas solicitações.',
        })
    }
}

// ==========================================
// LISTAR TODAS AS SOLICITAÇÕES
// ACESSO ADMINISTRATIVO
// ==========================================

export async function getAllHelpRequests(
    _req: Request,
    res: Response
) {
    try {
        const helpRequests = await prisma.helpRequest.findMany({
            include: {
                beneficiary: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },

            orderBy: {
                createdAt: 'desc',
            },
        })

        return res.status(200).json(helpRequests)
    } catch {
        console.error('Falha ao listar solicitações de ajuda.')

        return res.status(500).json({
            error: 'Erro ao consultar solicitações de ajuda.',
        })
    }
}

// ==========================================
// ALTERAR STATUS DA SOLICITAÇÃO
// ACESSO ADMINISTRATIVO
// ==========================================

export async function updateHelpRequestStatus(
    req: Request,
    res: Response
) {
    try {
        const adminId = res.locals.user.id

        const idValidation = z.string().uuid().safeParse(
            req.params.id
        )

        if (!idValidation.success) {
            return res.status(400).json({
                error: 'Identificador da solicitação inválido.',
            })
        }

        const id = idValidation.data

        const validation = updateStatusSchema.safeParse(
            req.body
        )

        if (!validation.success) {
            return res.status(400).json({
                error: 'Status da solicitação inválido.',
            })
        }

        const { status } = validation.data

        const result = await prisma.$transaction(
            async (tx) => {
                const existingRequest =
                    await tx.helpRequest.findUnique({
                        where: { id },
                    })

                if (!existingRequest) {
                    return {
                        type: 'NOT_FOUND' as const,
                    }
                }

                const currentStatus = existingRequest.status

                // Impedir alterações de status indevidas
                const validTransition =
                    (
                        currentStatus === 'PENDING' &&
                        (
                            status === 'APPROVED' ||
                            status === 'REJECTED'
                        )
                    ) ||
                    (
                        currentStatus === 'APPROVED' &&
                        status === 'DELIVERED'
                    )

                if (!validTransition) {
                    return {
                        type: 'INVALID_TRANSITION' as const,
                    }
                }

                const updatedRequest =
                    await tx.helpRequest.update({
                        where: { id },

                        data: {
                            status,
                        },

                        include: {
                            beneficiary: {
                                select: {
                                    id: true,
                                    name: true,
                                    email: true,
                                },
                            },
                        },
                    })

                await tx.auditLog.create({
                    data: {
                        userId: adminId,
                        action: 'HELP_REQUEST_STATUS_UPDATED',

                        details: JSON.stringify({
                            requestId: id,
                            beneficiaryId: existingRequest.beneficiaryId,
                            previousStatus: currentStatus,
                            newStatus: status,
                        }),
                    },
                })

                return {
                    type: 'SUCCESS' as const,
                    helpRequest: updatedRequest,
                }
            },

            {
                isolationLevel: 'Serializable',
            }
        )

        if (result.type === 'NOT_FOUND') {
            return res.status(404).json({
                error: 'Solicitação de ajuda não encontrada.',
            })
        }

        if (result.type === 'INVALID_TRANSITION') {
            return res.status(400).json({
                error: 'Alteração de status não permitida.',
            })
        }

        return res.status(200).json({
            message: 'Status da solicitação atualizado com sucesso.',
            helpRequest: result.helpRequest,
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

        console.error('Falha ao atualizar solicitação.')

        return res.status(500).json({
            error: 'Erro ao atualizar status da solicitação.',
        })
    }
}
