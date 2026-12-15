import { api } from './api'
import { USE_MOCK, db, erro, wait } from './mockDb'


export async function login(email, senha) {
  if (USE_MOCK) {
    await wait()
    const v = db.vendedores.find((x) => x.email === email && x.senha === senha)
    if (!v) throw erro('E-mail ou senha incorretos.', 401)
    const { senha: _senha, ...vendedor } = v
    return { token: `mock-token-${v.id_vendedor}`, vendedor }
  }

  const { data } = await api.post('/auth/login', { email, password: senha }, { skipUnauthorized: true })
  const token = data.access_token

  const { data: v } = await api.get('/vendedores', { headers: { Authorization: `Bearer ${token}` } })
  return {
    token,
    vendedor: { id_vendedor: v.id_vendedor, nome: v.nome_vendedor, nome_loja: v.nome_loja, email: v.email, telefone: v.telefone },
  }
}

export async function cadastrar({ nome, nome_loja, email, senha, telefone }) {
  if (USE_MOCK) {
    await wait()
    if (db.vendedores.some((x) => x.email === email)) throw erro('Já existe uma conta com esse e-mail.', 409)
    db.vendedores.push({ id_vendedor: db.seq.vendedor++, nome, nome_loja, email, senha, telefone: telefone || '' })
    return
  }
  await api.post(
    '/auth/create_account',
    { nome_vendedor: nome, nome_loja, email, senha, telefone: telefone || '' },
    { skipUnauthorized: true },
  )
}
