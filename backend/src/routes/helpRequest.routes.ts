
import { Router } from 'express'

import {
    createHelpRequest,
    getMyHelpRequests,
    getAllHelpRequests,
    updateHelpRequestStatus,
} from '../controllers/helpRequest.controller.js'

import { authenticate } from '../middlewares/auth.middleware.js'
import { authorize } from '../middlewares/role.middleware.js'

const router = Router()

// ==========================================
// ROTAS DO BENEFICIÁRIO
// ==========================================

// Criar uma solicitação de ajuda
router.post(
    '/',
    authenticate,
    authorize('BENEFICIARY'),
    createHelpRequest
)

// Consultar as próprias solicitações
router.get(
    '/my',
    authenticate,
    authorize('BENEFICIARY'),
    getMyHelpRequests
)

// ==========================================
// ROTAS DO ADMINISTRADOR
// ==========================================

// Listar todas as solicitações
router.get(
    '/',
    authenticate,
    authorize('ADMIN'),
    getAllHelpRequests
)

// Aprovar, rejeitar ou registrar entrega
router.patch(
    '/:id/status',
    authenticate,
    authorize('ADMIN'),
    updateHelpRequestStatus
)

export default router
