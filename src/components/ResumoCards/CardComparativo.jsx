import React from "react"
import "./resumoCards.css"

/**
 * Card de comparativo de vendas (valor atual x ano anterior).
 * Usado no Dashboard de Vendas do Dia.
 */
export const CardComparativo = ({
  titulo,
  percentual,
  valor,
  valorAnterior,
  Icon,
  cor = "bg-info-300",
  corAnterior = "",
  iconColor = "white",
}) => {
  return (
    <div className={`resumo-card ${cor}`}>
      <div className="resumo-card__header">
        <h3 className="resumo-card__titulo">{titulo}</h3>
        {percentual && <h4 className="resumo-card__percentual">{percentual}</h4>}
      </div>

      <p className="resumo-card__valor">{valor}</p>

      {valorAnterior && (
        <p className={`resumo-card__rodape ${corAnterior}`}>{valorAnterior}</p>
      )}

      {Icon && <Icon className="resumo-card__icone" color={iconColor} />}
    </div>
  )
}
