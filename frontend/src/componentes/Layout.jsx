// Partes fixas da página e o botão "Voltar", reutilizado em três telas.

import Icone from "./Icone.jsx";

export function Cabecalho() {
  return (
    <header className="barra-app">
      <div className="barra-app__interno">
        <span className="marca">
          <span className="marca__simbolo">
            <Icone nome="haltere" className="marca__icone" />
          </span>
          <span className="marca__nome">GymLog</span>
        </span>
        <span className="barra-app__lema">Seu diário de treinos</span>
      </div>
    </header>
  );
}

export function Rodape() {
  return (
    <footer className="rodape-app">
      <p>GymLog · Projeto acadêmico de Tecnologia de Construção de Software I</p>
    </footer>
  );
}

export function BotaoVoltar({ id, aoClicar, rotulo = "Voltar" }) {
  return (
    <button id={id} className="btn-voltar" type="button" onClick={aoClicar}>
      <Icone nome="voltar" className="btn-voltar__icone" /> {rotulo}
    </button>
  );
}

// Cabeçalho de uma seção da tela: título, contagem opcional e uma ação à direita.
export function CabecalhoSecao({ titulo, contagem, children }) {
  return (
    <div className="secao__cabecalho">
      <h2 className="secao__titulo">
        {titulo}
        {contagem !== undefined && <span className="secao__contagem">{contagem}</span>}
      </h2>
      {children}
    </div>
  );
}
