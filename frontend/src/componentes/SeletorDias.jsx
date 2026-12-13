// Seletor dos dias da semana do treino, pensado para o menor número de toques:
// os 7 dias em uma linha, atalhos para as rotinas mais comuns e um resumo da seleção.
// É controlado pelo pai: recebe os dias marcados e avisa cada mudança por aoMudar.

import { DIAS_SEMANA, descreverDias } from "../lib/calculos.js";

const ATALHOS = [
  { rotulo: "Seg, Qua e Sex", dias: [0, 2, 4] },
  { rotulo: "Ter e Qui", dias: [1, 3] },
  { rotulo: "Seg a Sex", dias: [0, 1, 2, 3, 4] },
  { rotulo: "Todos os dias", dias: [0, 1, 2, 3, 4, 5, 6] },
];

const mesmosDias = (a, b) => a.length === b.length && a.every((dia) => b.includes(dia));

export default function SeletorDias({ dias, aoMudar }) {
  function alternar(indice) {
    aoMudar(dias.includes(indice) ? dias.filter((d) => d !== indice) : [...dias, indice].sort((a, b) => a - b));
  }

  return (
    <fieldset className="seletor-dias">
      <legend>Dias da semana</legend>

      {/* Cada dia é um checkbox de verdade, coberto pelo visual de botão: o teclado,
          o leitor de tela e os testes continuam usando o controle nativo. */}
      <div className="seletor-dias__semana">
        {DIAS_SEMANA.map((nomeDoDia, indice) => (
          <label key={nomeDoDia} className="seletor-dias__dia">
            <input
              type="checkbox"
              name="dia"
              value={indice}
              checked={dias.includes(indice)}
              onChange={() => alternar(indice)}
            />
            <span aria-hidden="true">{nomeDoDia.slice(0, 3)}</span>
            <span className="visualmente-oculto">{nomeDoDia}</span>
          </label>
        ))}
      </div>

      <div className="seletor-dias__atalhos" role="group" aria-label="Atalhos de rotina">
        {ATALHOS.map((atalho) => (
          <button
            key={atalho.rotulo}
            type="button"
            className="seletor-dias__atalho"
            aria-pressed={mesmosDias(dias, atalho.dias)}
            onClick={() => aoMudar(atalho.dias)}
          >
            {atalho.rotulo}
          </button>
        ))}
      </div>

      <p className="seletor-dias__resumo" aria-live="polite">
        {dias.length === 0
          ? "Nenhum dia selecionado"
          : `${dias.length} ${dias.length === 1 ? "dia" : "dias"} por semana: ${descreverDias(dias)}`}
      </p>
    </fieldset>
  );
}
