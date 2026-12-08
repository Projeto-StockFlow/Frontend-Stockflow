import { useRef, useState } from 'react'
import { redimensionarImagem } from '../utils/imagem'

export default function ImagemInput({ valor, onChange }) {
  const inputRef = useRef(null)
  const [erro, setErro] = useState('')

  async function escolher(e) {
    const arquivo = e.target.files?.[0]
    e.target.value = ''
    if (!arquivo) return
    setErro('')
    try {
      onChange(await redimensionarImagem(arquivo))
    } catch (err) {
      setErro(err.message)
    }
  }

  return (
    <div className="imagem-input">
      <input ref={inputRef} type="file" accept="image/*" hidden onChange={escolher} />
      {valor ? (
        <div className="imagem-linha">
          <img src={valor} alt="Pré-visualização do produto" />
          <button type="button" className="btn-texto" onClick={() => onChange(null)}>
            × Remover
          </button>
        </div>
      ) : (
        <button type="button" className="imagem-caixa" onClick={() => inputRef.current.click()}>
          <span>＋</span>
          Imagem
          <small>opcional</small>
        </button>
      )}
      {erro && <div className="formerr" style={{ marginTop: 8 }}>{erro}</div>}
    </div>
  )
}
