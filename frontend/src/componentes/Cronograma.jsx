// Semana em linha do tempo vertical: um item por dia (DiaSemana), com a data e os
// treinos daquele dia. CartaoCardio também é usado na tela do treino.

import {
  DIAS_SEMANA,
  calcularRepeticoesTreino,
  contarSeriesTreino,
  datasDaSemana,
  diaSemanaDeHoje,
  percentualGeralDoCardio,
  textoDasMetas,
  treinosDoDia,
} from "../lib/calculos.js";
import Icone from "./Icone.jsx";

// Comunicação filho → pai: os cartões não sabem navegar; avisam o clique pelos callbacks.
export default function Cronograma({ treinos, aoAbrirTreino, aoAbrirCardio }) {
  const hoje = diaSemanaDeHoje();
  const datas = datasDaSemana();
  return DIAS_SEMANA.map((nomeDoDia, indiceDoDia) => (
    <DiaSemana
      key={nomeDoDia}
      nome={nomeDoDia}
      data={datas[indiceDoDia]}
      ehHoje={indiceDoDia === hoje}
      treinos={treinosDoDia(treinos, indiceDoDia)}
      aoAbrirTreino={aoAbrirTreino}
      aoAbrirCardio={aoAbrirCardio}
    />
  ));
}

function DiaSemana({ nome, data, ehHoje, treinos, aoAbrirTreino, aoAbrirCardio }) {
  const classes = ["dia", ehHoje && "dia--hoje", treinos.length === 0 && "dia--descanso"].filter(Boolean).join(" ");
  return (
    <article className={classes}>
      <div className="dia__marcador" aria-hidden="true">
        <span className="dia__sigla">{nome.slice(0, 3)}</span>
        <span className="dia__data">{data.getDate()}</span>
      </div>
      <div className="dia__conteudo">
        <div className="dia__cabecalho">
          <h3 className="dia__nome">{nome}</h3>
          {ehHoje && <span className="dia__etiqueta-hoje">Hoje</span>}
        </div>
        {treinos.length === 0 ? (
          <p className="descanso">
            <Icone nome="descanso" className="descanso__icone" />
            Descanso
          </p>
        ) : (
          treinos.map((treino) => (
            <div key={treino.id} className="dia__treino">
              <CartaoTreino treino={treino} aoAbrir={() => aoAbrirTreino(treino.id)} />
              {treino.cardio && <CartaoCardio treino={treino} aoAbrir={() => aoAbrirCardio(treino.id)} />}
            </div>
          ))
        )}
      </div>
    </article>
  );
}

function CartaoTreino({ treino, aoAbrir }) {
  return (
    <button className="treino" type="button" onClick={aoAbrir}>
      <span className="treino__corpo">
        <span className="treino__nome">{treino.nome}</span>
        <span className="treino__descricao">{treino.descricao || "Sem descrição"}</span>
        <span className="treino__resumo">
          <span><strong data-resumo="exercicios">{treino.exercicios.length}</strong> exercícios</span>
          <span><strong data-resumo="series">{contarSeriesTreino(treino)}</strong> séries</span>
          <span><strong data-resumo="repeticoes">{calcularRepeticoesTreino(treino)}</strong> reps</span>
        </span>
      </span>
      <Icone nome="seta" className="treino__seta" />
    </button>
  );
}

export function CartaoCardio({ treino, aoAbrir }) {
  const percentual = percentualGeralDoCardio(treino.cardio);
  return (
    <button className="cardio-dia" type="button" onClick={aoAbrir}>
      <span className="cardio-dia__icone-fundo">
        <Icone nome="cardio" className="cardio-dia__icone" />
      </span>
      <span className="cardio-dia__corpo">
        <span className="cardio-dia__topo">
          <span className="cardio-dia__modalidade">{treino.cardio.modalidade || "Cardio"}</span>
          <span className="cardio-dia__percentual">{percentual}%</span>
        </span>
        <span className="cardio-dia__meta">{textoDasMetas(treino.cardio)}</span>
        <span className="cardio-dia__barra">
          <span className="cardio-dia__preenchido" style={{ width: `${percentual}%` }} />
        </span>
      </span>
      <Icone nome="seta" className="cardio-dia__seta" />
    </button>
  );
}
