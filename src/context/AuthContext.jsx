import { useCallback, useEffect, useState } from 'react'
import * as authService from '../services/authService'
import { setUnauthorizedHandler, tokenStorage } from '../services/api'
import { AuthContext } from './authContextValue'

const VENDEDOR_KEY = 'stockflow_vendedor'

function lerVendedor() {
  try {
    const vendedor = JSON.parse(localStorage.getItem(VENDEDOR_KEY))
    return vendedor && typeof vendedor === 'object' ? vendedor : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => tokenStorage.get())
  const [vendedor, setVendedor] = useState(lerVendedor)

  const logout = useCallback(() => {
    tokenStorage.clear()
    localStorage.removeItem(VENDEDOR_KEY)
    setToken(null)
    setVendedor(null)
  }, [])
  useEffect(() => {
    setUnauthorizedHandler(logout)
    return () => setUnauthorizedHandler(null)
  }, [logout])

  async function login(email, senha) {
    const data = await authService.login(email, senha)
    tokenStorage.set(data.token)
    localStorage.setItem(VENDEDOR_KEY, JSON.stringify(data.vendedor))
    setToken(data.token)
    setVendedor(data.vendedor)
  }

  async function cadastrar(dados) {
    await authService.cadastrar(dados)
  }

  return (
    <AuthContext.Provider value={{ token, vendedor, login, cadastrar, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
