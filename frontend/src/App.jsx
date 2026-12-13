// Componente raiz: guarda qual tela está aberta e passa a função "navegar" para as
// telas. Cada tela recebe por props só os ids de que precisa.

import { useCallback, useState } from "react";
import { Cabecalho, Rodape } from "./componentes/Layout.jsx";
import { useTreino } from "./estado/TreinosContext.jsx";
import TelaCardio from "./telas/TelaCardio.jsx";
import TelaExercicio from "./telas/TelaExercicio.jsx";
import TelaFormularioTreino from "./telas/TelaFormularioTreino.jsx";
import TelaTreino from "./telas/TelaTreino.jsx";
import TelaTreinos from "./telas/TelaTreinos.jsx";

export default function App() {
  const [rota, setRota] = useState({ tela: "treinos" });

  // Mantém os ids já escolhidos, a menos que a navegação informe outros.
  // useCallback deixa a função estável, para não disparar os efeitos das telas à toa.
  const navegar = useCallback((tela, parametros = {}) => {
    setRota((atual) => ({ idTreino: atual.idTreino, idExercicio: atual.idExercicio, tela, ...parametros }));
  }, []);

  const treinoEmEdicao = useTreino(rota.idTreino);
  const abrirTreinoSalvo = (treino) => navegar("treino", { idTreino: treino.id, jaAtualizado: true });

  return (
    <>
      <Cabecalho />
      <main id="app" className="principal-app">
        {rota.tela === "treinos" && <TelaTreinos navegar={navegar} />}
        {rota.tela === "novo-treino" && (
          <TelaFormularioTreino aoSalvar={abrirTreinoSalvo} aoCancelar={() => navegar("treinos")} />
        )}
        {rota.tela === "editar-treino" && treinoEmEdicao && (
          <TelaFormularioTreino
            treino={treinoEmEdicao}
            aoSalvar={abrirTreinoSalvo}
            aoCancelar={() => navegar("treino", { idTreino: rota.idTreino, jaAtualizado: true })}
          />
        )}
        {rota.tela === "treino" && (
          // key: trocar de treino recria a tela, com estado novo
          <TelaTreino key={rota.idTreino} idTreino={rota.idTreino} jaAtualizado={rota.jaAtualizado} navegar={navegar} />
        )}
        {rota.tela === "exercicio" && (
          <TelaExercicio idTreino={rota.idTreino} idExercicio={rota.idExercicio} navegar={navegar} />
        )}
        {rota.tela === "cardio" && <TelaCardio idTreino={rota.idTreino} rascunho={rota.rascunho} navegar={navegar} />}
      </main>
      <Rodape />
    </>
  );
}
