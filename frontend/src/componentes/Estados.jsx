// Estados de uma área da tela: carregando, vazio e erro. São reutilizados em todas as
// telas que consultam ou listam dados.

import Icone from "./Icone.jsx";

export function Carregando({ texto }) {
  return (
    <div className="carregando" role="status">
      <span className="carregando__spinner" aria-hidden="true" />
      <p className="carregando__texto">{texto}</p>
    </div>
  );
}

// acao (opcional): { rotulo, aoClicar }
export function EstadoVazio({ texto, acao, erro = false }) {
  return (
    <div className={erro ? "estado-vazio estado-vazio--erro" : "estado-vazio"} role={erro ? "alert" : undefined}>
      <Icone nome="vazio" className="estado-vazio__icone" />
      <p className="estado-vazio__texto">{texto}</p>
      {acao && (
        <button className="btn btn--primario" type="button" onClick={acao.aoClicar}>
          {acao.rotulo}
        </button>
      )}
    </div>
  );
}

// Erro de consulta: a mensagem no lugar do conteúdo, com o botão que refaz a consulta.
export function ErroConsulta({ mensagem, aoTentarNovamente }) {
  return <EstadoVazio erro texto={mensagem} acao={{ rotulo: "Tentar novamente", aoClicar: aoTentarNovamente }} />;
}
