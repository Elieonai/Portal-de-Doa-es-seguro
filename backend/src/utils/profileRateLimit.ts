
import bcrypt from 'bcryptjs'
import { prisma } from '../config/database.js'

// Configurações de segurança
const MAX_ATTEMPTS = 5
const WINDOW_MS = 15 * 60 * 1000
const BLOCK_DURATION_MS = 15 * 60 * 1000

type ProfilePasswordResult =
    | { status: 'VALID' }
    | { status: 'INVALID'; remainingAttempts: number }
    | { status: 'BLOCKED'; retryAfter: number }

// Verificar senha com controle persistente de tentativas
export async function verifyProfilePassword(
    userId: string,
    currentPassword: string,
    passwordHash: string
): Promise<ProfilePasswordResult> {

    return prisma.$transaction(async (tx) => {

        // Serializar tentativas simultâneas do mesmo usuário
        await tx.$queryRaw`
      SELECT "id"
      FROM "users"
      WHERE "id" = ${userId}
      FOR UPDATE
    `

        const now = new Date()

        const attempt = await tx.profileAttempt.findUnique({
            where: { userId },
        })

        // Verificar se existe um bloqueio ativo
        if (
            attempt?.blockedUntil &&
            attempt.blockedUntil > now
        ) {
            return {
                status: 'BLOCKED',
                retryAfter: Math.ceil(
                    (attempt.blockedUntil.getTime() - now.getTime()) / 1000
                ),
            }
        }

        // Verificar se o intervalo anterior expirou
        const windowExpired =
            !attempt ||
            attempt.blockedUntil !== null ||
            now.getTime() - attempt.windowStartedAt.getTime() >= WINDOW_MS

        const previousAttempts = windowExpired
            ? 0
            : attempt.failedAttempts

        const windowStartedAt = windowExpired
            ? now
            : attempt.windowStartedAt

        // Confirmar a senha atual
        const passwordValid = await bcrypt.compare(
            currentPassword,
            passwordHash
        )

        // Reiniciar contador após confirmação válida
        if (passwordValid) {
            await tx.profileAttempt.deleteMany({
                where: { userId },
            })

            return {
                status: 'VALID',
            }
        }

        // Registrar tentativa incorreta
        const failedAttempts = previousAttempts + 1

        const blockedUntil =
            failedAttempts >= MAX_ATTEMPTS
                ? new Date(Date.now() + BLOCK_DURATION_MS)
                : null

        await tx.profileAttempt.upsert({
            where: { userId },

            create: {
                userId,
                failedAttempts,
                windowStartedAt,
                blockedUntil,
            },

            update: {
                failedAttempts,
                windowStartedAt,
                blockedUntil,
            },
        })

        // Registrar bloqueio na auditoria
        if (blockedUntil) {
            await tx.auditLog.create({
                data: {
                    userId,
                    action: 'USER_PROFILE_RATE_LIMITED',
                    details: JSON.stringify({
                        failedAttempts,
                        blockedUntil: blockedUntil.toISOString(),
                    }),
                },
            })

            return {
                status: 'BLOCKED',
                retryAfter: Math.ceil(BLOCK_DURATION_MS / 1000),
            }
        }

        return {
            status: 'INVALID',
            remainingAttempts: MAX_ATTEMPTS - failedAttempts,
        }

    }, {
        maxWait: 5000,
        timeout: 10000,
    })
}
