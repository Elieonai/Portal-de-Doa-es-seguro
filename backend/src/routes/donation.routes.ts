import { Router } from 'express'

import {
    createDonation,
    getMyDonations,
    getAllDonations,
} from '../controllers/donation.controller.js'

import { authenticate } from '../middlewares/auth.middleware.js'
import { authorize } from '../middlewares/role.middleware.js'

const router = Router()

// Registrar uma doação simulada
// Acesso exclusivo do doador
router.post(
    '/',
    authenticate,
    authorize('DONOR'),
    createDonation
)

// Consultar as próprias doações
// Acesso exclusivo do doador
router.get(
    '/my',
    authenticate,
    authorize('DONOR'),
    getMyDonations
)

// Consultar todas as doações
// Acesso exclusivo do administrador
router.get(
    '/',
    authenticate,
    authorize('ADMIN'),
    getAllDonations
)

export default router