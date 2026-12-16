import React from "react"
import "./resumoCards.css"

/**
 * Card de indicador numérico (quantidade do dia + total do mês).
 * Usado nos dashboards de Contingência e de Integrações Mindset.
 */
export const CardIndicador = ({
  titulo,
  valor,
  rotulo,
  subValor,
  subTexto,
  cor = "bg-primary-300",
}) => {
  const temRodape = subValor !== undefined && subValor !== null && subValor !== ""

  return (
    <div className={`resumo-card ${cor}`}>
      <div className="resumo-card__header resumo-card__header--empilhado">
        {rotulo && <span className="resumo-card__rotulo">{rotulo}</span>}
        <h5 className="resumo-card__titulo">{titulo}</h5>
      </div>

      <p className="resumo-card__valor">{valor}</p>

      {temRodape && (
        <div className="resumo-card__rodape">
          <span className="resumo-card__rodape-valor">{subValor}</span>
          {subTexto && <span>{subTexto}</span>}
        </div>
      )}
    </div>
  )
}
