
import 'dotenv/config'
import app from './app.js'

const PORT = Number(process.env.PORT) || 3000

const FRONTEND_URL =
  process.env.FRONTEND_URL || 'http://localhost:5173'

app.listen(PORT, '127.0.0.1', () => {
  console.log('==========================================')
  console.log('J&E Solidário — Backend')
  console.log(`Servidor rodando em http://localhost:${PORT}`)
  console.log(`Frontend autorizado: ${FRONTEND_URL}`)
  console.log('==========================================')
})
