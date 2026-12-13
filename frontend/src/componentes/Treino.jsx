// Componentes da tela do treino: indicadores e linha de exercício.

import { useAcao } from "../hooks/useAcao.js";
import { calcularRepeticoesExercicio, calcularRepeticoesTreino, contarSeriesTreino } from "../lib/calculos.js";
import Icone from "./Icone.jsx";

export function PainelMetricas({ treino }) {
  const metricas = [
    ["exercicios", treino.exercicios.length, "Exercícios"],
    ["series", contarSeriesTreino(treino), "Séries"],
    ["repeticoes", calcularRepeticoesTreino(treino), "Repetições"],
  ];
  return (
    <div id="resumo-treino" className="indicadores">
      {metricas.map(([chave, valor, rotulo]) => (
        <div key={chave} className="indicador">
          <span className="indicador__rotulo">{rotulo}</span>
          <span className="indicador__valor" id={`metrica-${chave}`}>{valor}</span>
        </div>
      ))}
    </div>
  );
}

export function CartaoExercicio({ exercicio, posicao, aoAbrir, aoRemover }) {
  const [removendo, executar] = useAcao();
  const quantidade = exercicio.series.length;

  function remover() {
    // Remover destrói as séries junto, por isso pede confirmação.
    if (window.confirm(`Remover "${exercicio.nome}" e todas as suas séries?`)) {
      executar(aoRemover, "Exercício removido.");
    }
  }

  return (
    <article className="cartao">
      <span className="cartao__posicao" aria-hidden="true">{posicao}</span>
      <div className="cartao__corpo">
        <h3 className="cartao__titulo">{exercicio.nome}</h3>
        <p className="cartao__meta">
          <span data-resumo="series">{quantidade} {quantidade === 1 ? "série" : "séries"}</span>
          <span aria-hidden="true">·</span>
          <span><strong data-resumo="repeticoes">{calcularRepeticoesExercicio(exercicio)}</strong> repetições</span>
        </p>
      </div>
      <div className="cartao__acoes">
        <button
          className="btn btn--icone"
          type="button"
          data-acao="remover-exercicio"
          aria-label="Remover exercício"
          title="Remover exercício"
          disabled={removendo}
          onClick={remover}
        >
          <Icone nome="lixeira" className="btn__icone" />
        </button>
        <button className="btn btn--secundario btn--pequeno" type="button" onClick={aoAbrir}>
          Abrir <Icone nome="seta" className="btn__icone" />
        </button>
      </div>
    </article>
  );
}
