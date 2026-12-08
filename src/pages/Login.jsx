import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

const VAZIO = { nome: '', nome_loja: '', email: '', senha: '', telefone: '' }

export default function Login() {
  const { token, login, cadastrar } = useAuth()
  const navigate = useNavigate()

  const [modo, setModo] = useState('entrar')
  const [form, setForm] = useState(VAZIO)
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [erro, setErro] = useState('')
  const [aviso, setAviso] = useState('')
  const [carregando, setCarregando] = useState(false)

  if (token) return <Navigate to="/produtos" replace />

  const cadastro = modo === 'cadastro'

  function alterar(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function trocarModo(novo) {
    setModo(novo)
    setErro('')
    setAviso('')
    setForm(VAZIO)
  }

  function validar() {
    if (!form.email.trim() || !form.senha) return 'Preencha e-mail e senha.'
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return 'Informe um e-mail válido.'
    if (cadastro) {
      if (!form.nome.trim() || !form.nome_loja.trim()) return 'Preencha seu nome e o empreendimento.'
      if (form.senha.length < 6) return 'A senha deve ter pelo menos 6 caracteres.'
    }
    return ''
  }

  async function enviar(e) {
    e.preventDefault()
    const msg = validar()
    if (msg) return setErro(msg)

    setErro('')
    setCarregando(true)
    try {
      const email = form.email.trim().toLowerCase()
      if (cadastro) {
        await cadastrar({ ...form, email })
        trocarModo('entrar')
        setAviso('Conta criada! Entre para continuar.')
      } else {
        await login(email, form.senha)
        navigate('/produtos', { replace: true })
      }
    } catch (err) {
      setErro(err.message)
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div className="login-pagina">
      <div className="login-marca">
        <span className="loja-logo">
          <img src="/logo.png" alt="" onError={(e) => (e.currentTarget.style.display = 'none')} />
        </span>
        <strong>StockFlow</strong>
      </div>

      <div className="login-conteudo">
        <section className="login-hero">
          <small>ÁREA DO VENDEDOR</small>
          <h1>Seu estoque organizado, de qualquer tela.</h1>
          <p>Cadastre produtos, registre entradas e saídas e encontre tudo pela pesquisa.</p>
        </section>

        <form className="login-card" onSubmit={enviar} noValidate>
          <h2>{cadastro ? 'Criar sua conta' : 'Entrar no StockFlow'}</h2>
          <p className="muted">
            {cadastro ? 'Leva menos de um minuto para começar.' : 'Use o e-mail da sua conta de vendedor(a).'}
          </p>

          <div className="abas" role="tablist">
            <button type="button" role="tab" aria-selected={!cadastro} onClick={() => trocarModo('entrar')}>
              Entrar
            </button>
            <button type="button" role="tab" aria-selected={cadastro} onClick={() => trocarModo('cadastro')}>
              Criar conta
            </button>
          </div>

          {aviso && <div className="formnote">{aviso}</div>}
          {erro && (
            <div className="formerr" role="alert">
              {erro}
            </div>
          )}

          {cadastro && (
            <div className="duas">
              <div className="campo">
                <label htmlFor="nome">Seu nome</label>
                <input id="nome" name="nome" value={form.nome} onChange={alterar} placeholder="Ana Souza" autoComplete="name" />
              </div>
              <div className="campo">
                <label htmlFor="nome_loja">Empreendimento</label>
                <input id="nome_loja" name="nome_loja" value={form.nome_loja} onChange={alterar} placeholder="Ateliê Lume" />
              </div>
            </div>
          )}

          <div className="campo">
            <label htmlFor="email">E-mail</label>
            <input id="email" name="email" type="email" value={form.email} onChange={alterar} placeholder="voce@empreendimento.com" autoComplete="email" />
          </div>

          <div className="campo">
            <label htmlFor="senha">Senha</label>
            <div className="input-senha">
              <input
                id="senha"
                name="senha"
                type={mostrarSenha ? 'text' : 'password'}
                value={form.senha}
                onChange={alterar}
                placeholder="••••••••"
                autoComplete={cadastro ? 'new-password' : 'current-password'}
              />
              <button type="button" onClick={() => setMostrarSenha(!mostrarSenha)} aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}>
                {mostrarSenha ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
            {cadastro && <span className="dica">Mínimo de 6 caracteres.</span>}
          </div>

          {cadastro && (
            <div className="campo">
              <label htmlFor="telefone">
                Telefone <span className="dica">(opcional)</span>
              </label>
              <input id="telefone" name="telefone" type="tel" value={form.telefone} onChange={alterar} autoComplete="tel" />
            </div>
          )}

          <button className="btn primario" type="submit" disabled={carregando}>
            {carregando ? 'Aguarde...' : cadastro ? 'Criar conta' : 'Entrar'}
          </button>

          {import.meta.env.VITE_USE_MOCK !== 'false' && !cadastro && (
            <p className="dica" style={{ marginTop: 14 }}>
              Modo teste: maria@teste.com / 123456
            </p>
          )}
        </form>
      </div>
    </div>
  )
}
