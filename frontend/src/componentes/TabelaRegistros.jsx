// Tabela reutilizada para as séries de um exercício e as sessões de um cardio:
// cada linha tem a marcação de "feito", o número, dois valores e o botão de remover.
//
// Props:
//   idCorpo      id do <tbody> (corpo-tabela-series | corpo-tabela-sessoes)
//   colunas      [{ chave, titulo }] dos dois valores
//   registros    [{ id, numero, feita, valores: { [chave]: texto } }]
//   rotulo       "série" | "sessão" (para os textos acessíveis)
//   aoAlternar(id, feita) e aoRemover(id) devolvem a Promise da operação

import { useState } from "react";
import { useAcao } from "../hooks/useAcao.js";
import Icone from "./Icone.jsx";

export default function TabelaRegistros({ idCorpo, classe, tituloNumero, colunas, registros, rotulo, textoVazio, aoAlternar, aoRemover, mensagemRemovido }) {
  return (
    <div className="tabela-rolavel">
      <table className={classe}>
        <thead>
          <tr>
            <th scope="col">Feito</th>
            <th scope="col">{tituloNumero}</th>
            {colunas.map((coluna) => (
              <th key={coluna.chave} scope="col">{coluna.titulo}</th>
            ))}
            <th scope="col"><span className="visualmente-oculto">Ações</span></th>
          </tr>
        </thead>
        <tbody id={idCorpo}>
          {registros.length === 0 ? (
            <tr>
              <td colSpan={colunas.length + 3}>
                <div className="estado-vazio estado-vazio--compacto">
                  <Icone nome="vazio" className="estado-vazio__icone" />
                  <p className="estado-vazio__texto">{textoVazio}</p>
                </div>
              </td>
            </tr>
          ) : (
            registros.map((registro) => (
              <LinhaRegistro
                key={registro.id}
                registro={registro}
                colunas={colunas}
                rotulo={rotulo}
                aoAlternar={aoAlternar}
                aoRemover={aoRemover}
                mensagemRemovido={mensagemRemovido}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function LinhaRegistro({ registro, colunas, rotulo, aoAlternar, aoRemover, mensagemRemovido }) {
  const [executando, executar] = useAcao();
  // Atualização otimista: a marcação aparece na hora; se o servidor recusar, a linha
  // volta a mostrar o valor salvo, porque a marcação temporária é descartada.
  const [marcacaoTemporaria, setMarcacaoTemporaria] = useState(null);
  const feita = marcacaoTemporaria ?? registro.feita;

  async function alternar(evento) {
    const marcada = evento.target.checked;
    setMarcacaoTemporaria(marcada);
    await executar(() => aoAlternar(registro.id, marcada));
    setMarcacaoTemporaria(null);
  }

  return (
    <tr className={feita ? "tabela-series__linha--feita" : undefined}>
      <td className="tabela-series__celula-check">
        <input
          type="checkbox"
          className="tabela-series__checkbox"
          checked={feita}
          onChange={alternar}
          disabled={executando}
          aria-label={`Marcar ${rotulo} ${registro.numero} como feita`}
        />
      </td>
      <td data-celula="numero">{registro.numero}</td>
      {colunas.map((coluna) => (
        <td key={coluna.chave} data-celula={coluna.chave} className="tabela-series__valor">
          {registro.valores[coluna.chave]}
        </td>
      ))}
      <td className="tabela-series__celula-acoes">
        <button
          className="btn btn--icone"
          type="button"
          data-acao={`remover-${rotulo === "série" ? "serie" : "sessao"}`}
          aria-label={`Remover ${rotulo} ${registro.numero}`}
          disabled={executando}
          onClick={() => executar(() => aoRemover(registro.id), mensagemRemovido)}
        >
          <Icone nome="lixeira" className="btn__icone" />
        </button>
      </td>
    </tr>
  );
}
