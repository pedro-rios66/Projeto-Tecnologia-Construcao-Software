// Tela inicial: consulta os treinos na API e mostra o treino de hoje e a semana em
// linha do tempo.

import { useEffect } from "react";
import Cronograma from "../componentes/Cronograma.jsx";
import { Carregando, ErroConsulta, EstadoVazio } from "../componentes/Estados.jsx";
import Icone from "../componentes/Icone.jsx";
import { CartaoHoje } from "../componentes/Inicio.jsx";
import { CabecalhoSecao } from "../componentes/Layout.jsx";
import { useTreinos } from "../estado/TreinosContext.jsx";
import { dataPorExtenso } from "../lib/calculos.js";

export default function TelaTreinos({ navegar }) {
  const { treinos, statusLista, erroLista, carregarTreinos } = useTreinos();

  // Consulta a API sempre que a tela abre, para mostrar os dados atuais do servidor.
  useEffect(() => {
    carregarTreinos();
  }, [carregarTreinos]);

  const carregando = statusLista === "carregando";
  const temTreinos = statusLista === "pronta" && treinos.length > 0;
  const abrirTreino = (idTreino) => navegar("treino", { idTreino });

  let conteudo;
  if (carregando) {
    conteudo = <Carregando texto="Carregando treinos..." />;
  } else if (statusLista === "erro") {
    conteudo = <ErroConsulta mensagem={erroLista} aoTentarNovamente={carregarTreinos} />;
  } else if (treinos.length === 0) {
    conteudo = (
      <EstadoVazio
        texto="Nenhum treino cadastrado ainda."
        acao={{ rotulo: "+ Novo Treino", aoClicar: () => navegar("novo-treino") }}
      />
    );
  } else {
    conteudo = (
      <Cronograma
        treinos={treinos}
        aoAbrirTreino={abrirTreino}
        aoAbrirCardio={(idTreino) => navegar("cardio", { idTreino })}
      />
    );
  }

  return (
    <section id="tela-treinos" className="tela">
      <header className="cabecalho-pagina">
        <p className="sobretitulo">{dataPorExtenso()}</p>
        <h1 className="titulo-pagina">Meus treinos</h1>
      </header>

      {temTreinos && <CartaoHoje treinos={treinos} aoAbrirTreino={abrirTreino} />}

      <CabecalhoSecao titulo="Sua semana">
        <button id="btn-novo-treino" className="btn btn--primario btn--pequeno" type="button" onClick={() => navegar("novo-treino")}>
          <Icone nome="mais" className="btn__icone" /> Novo Treino
        </button>
      </CabecalhoSecao>
      <div id="lista-treinos" className="semana" aria-live="polite" aria-busy={carregando}>
        {conteudo}
      </div>
    </section>
  );
}
