
import { Router } from 'express'

import {
    getAllUsers,
    updateUserStatus,
} from '../controllers/user.controller.js'

import { authenticate } from '../middlewares/auth.middleware.js'
import { authorize } from '../middlewares/role.middleware.js'

const router = Router()

// ==========================================
// ROTAS ADMINISTRATIVAS DE USUÁRIOS
// ==========================================

// Listar todos os usuários cadastrados
// Acesso exclusivo do administrador
router.get(
    '/',
    authenticate,
    authorize('ADMIN'),
    getAllUsers
)

// Alterar o status de um usuário
// Acesso exclusivo do administrador
router.patch(
    '/:id/status',
    authenticate,
    authorize('ADMIN'),
    updateUserStatus
)

export default router
