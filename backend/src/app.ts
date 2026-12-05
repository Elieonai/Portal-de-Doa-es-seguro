
import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import type { RequestHandler } from 'express'

import { prisma } from './config/database.js'

import authRoutes from './routes/auth.routes.js'
import campaignRoutes from './routes/campaign.routes.js'
import donationRoutes from './routes/donation.routes.js'
import userRoutes from './routes/user.routes.js'
import helpRequestRoutes from './routes/helpRequest.routes.js'
import auditRoutes from './routes/audit.routes.js'

const app = express()

const FRONTEND_URL =
    process.env.FRONTEND_URL || 'http://localhost:5173'

// ==========================================
// MIDDLEWARES DE SEGURANÇA
// ==========================================

const helmetMiddleware = helmet as unknown as () => RequestHandler

app.use(helmetMiddleware())

app.use(
    cors({
        origin: FRONTEND_URL,
    })
)

app.use(express.json({ limit: '100kb' }))

// ==========================================
// ROTA PRINCIPAL
// ==========================================

app.get('/', (_req, res) => {
    return res.status(200).json({
        message: 'API do J&E Solidário funcionando.',
        status: 'ok',
    })
})

// ==========================================
// VERIFICAÇÃO DA API
// ==========================================

app.get('/api/health', (_req, res) => {
    return res.status(200).json({
        status: 'ok',
        message: 'API funcionando corretamente.',
    })
})

// ==========================================
// VERIFICAÇÃO DO BANCO DE DADOS
// ==========================================

app.get('/api/health/database', async (_req, res) => {
    try {
        await prisma.$queryRaw`SELECT 1`

        return res.status(200).json({
            status: 'ok',
            database: 'connected',
            message: 'Banco de dados conectado com sucesso.',
        })
    } catch (error) {
        console.error('Erro na conexão com o banco:', error)

        return res.status(503).json({
            status: 'error',
            database: 'disconnected',
            message: 'Não foi possível conectar ao banco de dados.',
        })
    }
})

// ==========================================
// ROTAS DA API
// ==========================================

app.use('/api/auth', authRoutes)
app.use('/api/campaigns', campaignRoutes)
app.use('/api/donations', donationRoutes)
app.use('/api/users', userRoutes)
app.use('/api/help-requests', helpRequestRoutes)
app.use('/api/audit-logs', auditRoutes)

// ==========================================
// ROTA NÃO ENCONTRADA
// ==========================================

app.use((_req, res) => {
    return res.status(404).json({
        error: 'Rota não encontrada.',
    })
})

// ==========================================
// EXPORTAÇÃO DA APLICAÇÃO
// ==========================================

export default app
