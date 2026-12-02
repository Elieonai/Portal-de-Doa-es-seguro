// Encerrar a sessão do usuário
export function logoutUser(): void {
  sessionStorage.removeItem('token')
  sessionStorage.removeItem('user')
}