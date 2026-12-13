// Topo da tela inicial: o destaque do dia.

import {
  DIAS_SEMANA,
  calcularRepeticoesTreino,
  contarSeriesTreino,
  diaSemanaDeHoje,
  proximoTreino,
  textoDasMetas,
  treinosDoDia,
} from "../lib/calculos.js";
import Icone from "./Icone.jsx";

// Mostra os treinos de hoje ou, se hoje for descanso, o próximo treino da semana.
export function CartaoHoje({ treinos, aoAbrirTreino }) {
  const hoje = diaSemanaDeHoje();
  const treinosDeHoje = treinosDoDia(treinos, hoje);

  if (treinosDeHoje.length === 0) {
    const proximo = proximoTreino(treinos, hoje);
    return (
      <section className="hoje hoje--descanso" aria-label="Hoje">
        <p className="hoje__rotulo">Hoje · {DIAS_SEMANA[hoje]}</p>
        <h2 className="hoje__nome">Dia de descanso</h2>
        <p className="hoje__descricao">Recuperar também faz parte do treino.</p>
        {proximo && (
          <button className="hoje__proximo" type="button" onClick={() => aoAbrirTreino(proximo.treino.id)}>
            <Icone nome="calendario" className="hoje__proximo-icone" />
            <span>
              Próximo: <strong>{proximo.treino.nome}</strong>, {DIAS_SEMANA[proximo.dia].toLowerCase()}
            </span>
            <Icone nome="seta" className="hoje__proximo-seta" />
          </button>
        )}
      </section>
    );
  }

  return (
    <section className="hoje" aria-label="Hoje">
      <p className="hoje__rotulo">Hoje · {DIAS_SEMANA[hoje]}</p>
      {treinosDeHoje.map((treino) => (
        <div key={treino.id} className="hoje__treino">
          <div>
            <h2 className="hoje__nome">{treino.nome}</h2>
            <p className="hoje__descricao">{treino.descricao || "Sem descrição"}</p>
          </div>
          <ul className="hoje__numeros">
            <li><strong>{treino.exercicios.length}</strong> exercícios</li>
            <li><strong>{contarSeriesTreino(treino)}</strong> séries</li>
            <li><strong>{calcularRepeticoesTreino(treino)}</strong> reps</li>
            {treino.cardio && <li className="hoje__cardio">{treino.cardio.modalidade} · {textoDasMetas(treino.cardio)}</li>}
          </ul>
          <button className="btn btn--primario hoje__acao" type="button" onClick={() => aoAbrirTreino(treino.id)}>
            Abrir treino <Icone nome="seta" className="btn__icone" />
          </button>
        </div>
      ))}
    </section>
  );
}
