import { api } from './api'
import { USE_MOCK, db, erro, wait } from './mockDb'


export async function login(email, senha) {
  if (USE_MOCK) {
    await wait()
    const v = db.vendedores.find((x) => x.email === email && x.senha === senha)
    if (!v) throw erro('E-mail ou senha incorretos.', 401)
    const vendedor = {
      id_vendedor: v.id_vendedor,
      nome: v.nome,
      nome_loja: v.nome_loja,
      email: v.email,
      telefone: v.telefone || '',
    }
    return { token: `mock-token-${v.id_vendedor}`, vendedor }
  }
  const { data } = await api.post('/auth/login', { email, senha }, { skipUnauthorized: true })
  return { token: data.access_token, vendedor: data.vendedor }
}

export async function cadastrar({ nome, nome_loja, email, senha, telefone }) {
  if (USE_MOCK) {
    await wait()
    if (db.vendedores.some((x) => x.email === email)) throw erro('Já existe uma conta com esse e-mail.', 409)
    db.vendedores.push({ id_vendedor: db.seq.vendedor++, nome, nome_loja, email, senha, telefone: telefone || '' })
    return
  }
  await api.post(
    '/vendedores',
    { nome, nome_loja, email, senha, telefone: telefone || null },
    { skipUnauthorized: true },
  )
}
