// Anéis concêntricos de progresso do cardio (tempo por fora, distância por dentro) e a
// legenda de cada meta. Meta não definida (null) não aparece.

import { formatarNumero, percentualDaMeta } from "../lib/calculos.js";

export default function AneisMeta({ minutos, metaMinutos, km, metaKm }) {
  const metas = [
    { nome: "tempo", rotulo: "Tempo", raio: 52, atual: minutos, meta: metaMinutos, unidade: "min" },
    { nome: "distancia", rotulo: "Distância", raio: 36, atual: km, meta: metaKm, unidade: "km" },
  ];

  return (
    <div className="metas">
      <svg className="aneis" viewBox="0 0 120 120" role="img" aria-label="Progresso das metas de cardio">
        {metas.map((meta) => (
          <Anel key={meta.nome} {...meta} />
        ))}
      </svg>
      <div className="legenda-metas">
        {metas.filter((meta) => meta.meta !== null).map((meta) => (
          <LegendaMeta key={meta.nome} {...meta} />
        ))}
      </div>
    </div>
  );
}

// O contorno do círculo vira um tracejado do tamanho da circunferência; deslocar
// esse tracejado esconde a parte que ainda falta. Deslocamento 0 = anel completo.
function Anel({ nome, raio, atual, meta }) {
  const circunferencia = 2 * Math.PI * raio;
  const percentual = percentualDaMeta(atual, meta);
  return (
    <g className={meta === null ? "anel anel--oculto" : "anel"} data-anel={nome}>
      <circle className="anel__trilha" cx="60" cy="60" r={raio} />
      <circle
        className="anel__arco"
        cx="60"
        cy="60"
        r={raio}
        style={{ strokeDasharray: circunferencia, strokeDashoffset: circunferencia * (1 - percentual / 100) }}
      />
    </g>
  );
}

function LegendaMeta({ nome, rotulo, atual, meta, unidade }) {
  const restante = meta - atual;
  return (
    <div className={restante <= 0 ? "meta meta--concluida" : "meta"} data-meta={nome}>
      <span className="meta__rotulo">{rotulo}</span>
      <span className="meta__numeros">
        <strong>{formatarNumero(atual)}</strong> / <span>{formatarNumero(meta)} {unidade}</span>
      </span>
      <span className="meta__restante">
        {restante > 0 ? `faltam ${formatarNumero(restante)} ${unidade}` : "meta concluída"}
      </span>
    </div>
  );
}
