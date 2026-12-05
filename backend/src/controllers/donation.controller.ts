import type { Request, Response } from 'express'
import { prisma } from '../config/database.js'

// Registrar uma doação simulada
export async function createDonation(
    req: Request,
    res: Response
) {
    try {
        const donorId = res.locals.user.id
        const { campaignId, amount } = req.body ?? {}

        // Validar os dados recebidos
        if (
            typeof campaignId !== 'string' ||
            !campaignId.trim() ||
            typeof amount !== 'number' ||
            !Number.isFinite(amount) ||
            amount < 1 ||
            amount > 9999999999.99 ||
            !/^\d+(\.\d{1,2})?$/.test(String(amount))
        ) {
            return res.status(400).json({
                error: 'Informe uma campanha e um valor válido.',
            })
        }

        // Registrar a doação e a auditoria em uma transação
        const donation = await prisma.$transaction(async (tx) => {
            // Verificar se a campanha está ativa
            const campaign = await tx.campaign.findUnique({
                where: {
                    id: campaignId,
                },
            })

            if (!campaign || campaign.status !== 'ACTIVE') {
                return null
            }

            // Criar doação simulada
            const newDonation = await tx.donation.create({
                data: {
                    donorId,
                    campaignId,
                    amount,
                    status: 'COMPLETED',
                },
                include: {
                    campaign: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            })

            // Registrar evento de auditoria
            await tx.auditLog.create({
                data: {
                    userId: donorId,
                    action: 'DONATION_CREATED',
                    details: `Doação simulada registrada: ${newDonation.id}`,
                },
            })

            return newDonation
        }, {
            isolationLevel: 'Serializable',
        })

        if (!donation) {
            return res.status(400).json({
                error: 'Campanha inexistente ou indisponível.',
            })
        }

        return res.status(201).json({
            message: 'Doação simulada registrada com sucesso.',
            donation,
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

        console.error('Erro ao registrar doação:', error)

        return res.status(500).json({
            error: 'Não foi possível registrar a doação.',
        })
    }
}

// Listar doações do usuário autenticado
export async function getMyDonations(
    _req: Request,
    res: Response
) {
    try {
        const donorId = res.locals.user.id

        const donations = await prisma.donation.findMany({
            where: {
                donorId,
            },
            include: {
                campaign: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        })

        return res.status(200).json(donations)
    } catch (error) {
        console.error('Erro ao consultar doações:', error)

        return res.status(500).json({
            error: 'Não foi possível consultar as doações.',
        })
    }
}

// Listar todas as doações para o administrador
export async function getAllDonations(
    _req: Request,
    res: Response
) {
    try {
        const donations = await prisma.donation.findMany({
            include: {
                donor: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                campaign: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        })

        return res.status(200).json(donations)
    } catch (error) {
        console.error('Erro ao listar doações:', error)

        return res.status(500).json({
            error: 'Não foi possível listar as doações.',
        })
    }
}