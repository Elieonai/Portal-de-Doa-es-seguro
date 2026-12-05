
import type { Request, Response } from 'express'
import { prisma } from '../config/database.js'

// Validação dos dados da campanha
function validateCampaign(body: Request['body']) {
    const { name, description, goal } = body ?? {}

    if (
        typeof name !== 'string' ||
        name.trim().length < 3 ||
        name.trim().length > 120
    ) {
        throw new Error('O nome deve possuir entre 3 e 120 caracteres.')
    }

    if (
        typeof description !== 'string' ||
        description.trim().length < 10 ||
        description.trim().length > 2000
    ) {
        throw new Error('A descrição deve possuir entre 10 e 2000 caracteres.')
    }

    if (typeof goal !== 'number' && typeof goal !== 'string') {
        throw new Error('Informe uma meta de arrecadação válida.')
    }

    const goalValue = String(goal).trim()

    if (
        !/^\d{1,10}(\.\d{1,2})?$/.test(goalValue) ||
        Number(goalValue) <= 0
    ) {
        throw new Error('A meta deve ser positiva e possuir até duas casas decimais.')
    }

    return {
        name: name.trim(),
        description: description.trim(),
        goal: goalValue,
    }
}

// Listar campanhas
export async function listCampaigns(
    _req: Request,
    res: Response
) {
    try {
        const isAdmin = res.locals.user?.role === 'ADMIN'

        const campaigns = await prisma.campaign.findMany({
            where: isAdmin ? {} : { status: 'ACTIVE' },
            orderBy: {
                createdAt: 'desc',
            },
        })

        return res.status(200).json(campaigns)
    } catch (error) {
        console.error('Erro ao listar campanhas:', error)

        return res.status(500).json({
            message: 'Não foi possível listar as campanhas.',
        })
    }
}

// Consultar uma campanha
export async function getCampaign(
    req: Request<{ id: string }>,
    res: Response
) {
    try {
        const { id } = req.params
        const isAdmin = res.locals.user?.role === 'ADMIN'

        const campaign = await prisma.campaign.findFirst({
            where: {
                id,
                ...(isAdmin ? {} : { status: 'ACTIVE' }),
            },
        })

        if (!campaign) {
            return res.status(404).json({
                message: 'Campanha não encontrada.',
            })
        }

        return res.status(200).json(campaign)
    } catch (error) {
        console.error('Erro ao consultar campanha:', error)

        return res.status(500).json({
            message: 'Não foi possível consultar a campanha.',
        })
    }
}

// Criar campanha
export async function createCampaign(
    req: Request,
    res: Response
) {
    let data

    try {
        data = validateCampaign(req.body)
    } catch (error) {
        return res.status(400).json({
            message:
                error instanceof Error
                    ? error.message
                    : 'Dados inválidos.',
        })
    }

    try {
        const campaign = await prisma.$transaction(async (tx) => {
            const created = await tx.campaign.create({
                data: {
                    ...data,
                    status: 'ACTIVE',
                },
            })

            await tx.auditLog.create({
                data: {
                    userId: res.locals.user.id,
                    action: 'CAMPAIGN_CREATED',
                    details: `Campanha criada: ${created.id}`,
                },
            })

            return created
        })

        return res.status(201).json({
            message: 'Campanha criada com sucesso.',
            campaign,
        })
    } catch (error) {
        console.error('Erro ao criar campanha:', error)

        return res.status(500).json({
            message: 'Não foi possível criar a campanha.',
        })
    }
}

// Atualizar campanha
export async function updateCampaign(
    req: Request<{ id: string }>,
    res: Response
) {
    const { id } = req.params

    try {
        const existing = await prisma.campaign.findUnique({
            where: { id },
        })

        if (!existing) {
            return res.status(404).json({
                message: 'Campanha não encontrada.',
            })
        }

        let data

        try {
            data = validateCampaign({
                name: req.body?.name ?? existing.name,
                description:
                    req.body?.description ?? existing.description,
                goal: req.body?.goal ?? existing.goal.toString(),
            })
        } catch (error) {
            return res.status(400).json({
                message:
                    error instanceof Error
                        ? error.message
                        : 'Dados inválidos.',
            })
        }

        const campaign = await prisma.$transaction(async (tx) => {
            const updated = await tx.campaign.update({
                where: { id },
                data,
            })

            await tx.auditLog.create({
                data: {
                    userId: res.locals.user.id,
                    action: 'CAMPAIGN_UPDATED',
                    details: `Campanha atualizada: ${id}`,
                },
            })

            return updated
        })

        return res.status(200).json({
            message: 'Campanha atualizada com sucesso.',
            campaign,
        })
    } catch (error) {
        console.error('Erro ao atualizar campanha:', error)

        return res.status(500).json({
            message: 'Não foi possível atualizar a campanha.',
        })
    }
}

// Alterar status da campanha
export async function updateCampaignStatus(
    req: Request<{ id: string }>,
    res: Response
) {
    try {
        const { id } = req.params
        const { status } = req.body ?? {}

        if (
            status !== 'ACTIVE' &&
            status !== 'COMPLETED' &&
            status !== 'CANCELLED'
        ) {
            return res.status(400).json({
                message: 'Status de campanha inválido.',
            })
        }

        const existing = await prisma.campaign.findUnique({
            where: { id },
        })

        if (!existing) {
            return res.status(404).json({
                message: 'Campanha não encontrada.',
            })
        }

        const campaign = await prisma.$transaction(async (tx) => {
            const updated = await tx.campaign.update({
                where: { id },
                data: { status },
            })

            await tx.auditLog.create({
                data: {
                    userId: res.locals.user.id,
                    action: 'CAMPAIGN_STATUS_UPDATED',
                    details: `Campanha ${id}: ${existing.status} -> ${status}`,
                },
            })

            return updated
        })

        return res.status(200).json({
            message: 'Status atualizado com sucesso.',
            campaign,
        })
    } catch (error) {
        console.error('Erro ao alterar status:', error)

        return res.status(500).json({
            message: 'Não foi possível alterar o status da campanha.',
        })
    }
}
