import { prisma } from './config/database.js'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import dotenv from 'dotenv'
import authRoutes from './routes/auth.routes.js'

dotenv.config()

const app = express()

const PORT = Number(process.env.PORT || 3000)

const FRONTEND_URL =
  process.env.FRONTEND_URL || 'http://localhost:5173'

// Middlewares de segurança
app.use(helmet())

app.use(
  cors({
    origin: FRONTEND_URL,
  })
)

// Processamento de requisições JSON
app.use(express.json({ limit: '100kb' }))

// Rota inicial
app.get('/', (_req, res) => {
  res.json({
    message: 'API do Portal Solidário',
    version: '1.0.0',
    status: 'online',
  })
})

// Rota de verificação do servidor
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'Servidor funcionando corretamente',
    timestamp: new Date().toISOString(),
  })
})

// Verificação da conexão com o banco de dados
app.get('/api/health/database', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`

    res.status(200).json({
      status: 'ok',
      database: 'connected',
      message: 'Banco de dados conectado com sucesso',
    })
  } catch {
    res.status(503).json({
      status: 'error',
      database: 'disconnected',
      message: 'Falha na conexão com o banco de dados',
    })
  }
})
// Rotas de autenticação
app.use('/api/auth', authRoutes)

// Tratamento de rotas inexistentes
app.use((_req, res) => {
  res.status(404).json({
    error: 'Rota não encontrada',
  })
})

// Inicialização do servidor
app.listen(PORT, '127.0.0.1', () => {
  console.log('====================================')
  console.log('Portal Solidário - Backend')
  console.log(`Servidor: http://localhost:${PORT}`)
  console.log(`Ambiente: ${process.env.NODE_ENV}`)
  console.log('====================================')
})
