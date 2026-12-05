
import { Router } from 'express'

import {
    listCampaigns,
    getCampaign,
    createCampaign,
    updateCampaign,
    updateCampaignStatus,
} from '../controllers/campaign.controller.js'

import { authenticate } from '../middlewares/auth.middleware.js'
import { authorize } from '../middlewares/role.middleware.js'

const router = Router()

// Todas as rotas exigem autenticação
router.use(authenticate)

// Listar campanhas
router.get('/', listCampaigns)

// Consultar uma campanha
router.get('/:id', getCampaign)

// Criar campanha — somente administrador
router.post(
    '/',
    authorize('ADMIN'),
    createCampaign
)

// Atualizar campanha — somente administrador
router.put(
    '/:id',
    authorize('ADMIN'),
    updateCampaign
)

// Alterar status — somente administrador
router.patch(
    '/:id/status',
    authorize('ADMIN'),
    updateCampaignStatus
)

export default router
