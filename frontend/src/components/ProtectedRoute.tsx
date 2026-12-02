import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { getAuthenticatedUser } from '../services/api'
import type { User, UserRole } from '../services/api'

interface ProtectedRouteProps {
  children: ReactNode
  allowedRoles: UserRole[]
}

function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function verifyAuthentication() {
      const token = sessionStorage.getItem('token')

      if (!token) {
        if (active) setLoading(false)
        return
      }

      try {
        const response = await getAuthenticatedUser(token)

        if (active) {
          setUser(response.user)

          sessionStorage.setItem(
            'user',
            JSON.stringify(response.user)
          )
        }
      } catch {
        if (active) {
          sessionStorage.removeItem('token')
          sessionStorage.removeItem('user')
          setUser(null)
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    void verifyAuthentication()

    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-emerald-50">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600" />

          <p className="font-medium text-slate-600">
            Verificando autenticação...
          </p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (!allowedRoles.includes(user.role)) {
    const routes = {
      DONOR: '/doador',
      BENEFICIARY: '/beneficiario',
      ADMIN: '/admin',
    }

    return (
      <Navigate
        to={routes[user.role] || '/login'}
        replace
      />
    )
  }

  return <>{children}</>
}

export default ProtectedRoute