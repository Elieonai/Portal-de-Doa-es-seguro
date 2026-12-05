import { Router } from 'express'

import {
    getAllAuditLogs,
} from '../controllers/audit.controller.js'

import {
    authenticate,
} from '../middlewares/auth.middleware.js'

import {
    authorize,
} from '../middlewares/role.middleware.js'

const router = Router()

// ==========================================
// ROTAS DE AUDITORIA
// ==========================================

// Listar registros de auditoria
// Acesso exclusivo do administrador

router.get(
    '/',
    authenticate,
    authorize('ADMIN'),
    getAllAuditLogs
)

export default router