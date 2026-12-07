import { Router } from 'express'
import {
  register,
  login,
  updateProfile,
} from '../controllers/auth.controller.js'
import { authenticate } from '../middlewares/auth.middleware.js'
import { authorize } from '../middlewares/role.middleware.js'

const router = Router()

// Cadastro de usuários
router.post('/register', register)

// Login de usuários
router.post('/login', login)

// Dados do usuário autenticado
router.get('/me', authenticate, (_req, res) => {
  return res.status(200).json({
    message: 'Usuário autenticado com sucesso.',
    user: res.locals.user,
  })
})

// Atualização do próprio perfil
router.patch(
  '/profile',
  authenticate,
  authorize('DONOR', 'BENEFICIARY', 'ADMIN'),
  updateProfile
)

// Acesso exclusivo do doador
router.get(
  '/donor',
  authenticate,
  authorize('DONOR'),
  (_req, res) => {
    return res.status(200).json({
      message: 'Acesso autorizado ao doador.',
    })
  }
)

// Acesso exclusivo do beneficiário
router.get(
  '/beneficiary',
  authenticate,
  authorize('BENEFICIARY'),
  (_req, res) => {
    return res.status(200).json({
      message: 'Acesso autorizado ao beneficiário.',
    })
  }
)

// Acesso exclusivo do administrador
router.get(
  '/admin',
  authenticate,
  authorize('ADMIN'),
  (_req, res) => {
    return res.status(200).json({
      message: 'Acesso autorizado ao administrador.',
    })
  }
)

export default router