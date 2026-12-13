// Monta a lista de exercícios do treino com o menor esforço possível:
//   1. o usuário toca nos tipos de treino (Peito, Costas...);
//   2. aparecem os exercícios de cada tipo, e cada toque adiciona ou tira um;
//   3. o que não estiver no catálogo pode ser escrito, com sugestões enquanto digita.
// É controlado pelo pai (tipos, exercicios e as funções aoMudar...). "existentes" são
// os exercícios que o treino já tem, na edição: aparecem marcados e não saem por aqui,
// porque remover um exercício apaga as séries dele (isso fica na tela do treino, com confirmação).

import { useState } from "react";
import { TIPOS_DE_TREINO, buscarExercicios, normalizar } from "../lib/catalogo.js";
import Icone from "./Icone.jsx";

export default function SeletorExercicios({ tipos, aoMudarTipos, exercicios, aoMudarExercicios, existentes = [] }) {
  const [texto, setTexto] = useState("");
  const jaEscolhido = (nome) => existentes.includes(nome) || exercicios.includes(nome);

  function alternarTipo(nome) {
    // Mantém a ordem do catálogo, para a descrição sugerida sair sempre igual.
    const marcados = tipos.includes(nome) ? tipos.filter((t) => t !== nome) : [...tipos, nome];
    aoMudarTipos(TIPOS_DE_TREINO.map((t) => t.nome).filter((t) => marcados.includes(t)));
  }

  function alternarExercicio(nome) {
    aoMudarExercicios(exercicios.includes(nome) ? exercicios.filter((e) => e !== nome) : [...exercicios, nome]);
  }

  // Escrito à mão: se for igual a um nome do catálogo (sem contar acentos), usa a grafia dele.
  function adicionarEscrito(nome = texto) {
    const limpo = nome.trim().replace(/\s+/g, " ");
    if (!limpo) return;
    const doCatalogo = buscarExercicios(limpo, Infinity).find((e) => normalizar(e) === normalizar(limpo));
    const final = doCatalogo ?? limpo;
    if (!jaEscolhido(final)) aoMudarExercicios([...exercicios, final]);
    setTexto("");
  }

  const sugestoes = buscarExercicios(texto).filter((nome) => !jaEscolhido(nome));
  const total = existentes.length + exercicios.length;

  return (
    <fieldset className="seletor-exercicios">
      <legend>Exercícios <span className="discreto">(opcional)</span></legend>
      <p className="seletor-exercicios__dica">Escolha os tipos de treino e toque nos exercícios.</p>

      <div className="chips" role="group" aria-label="Tipos de treino">
        {TIPOS_DE_TREINO.map((tipo) => (
          <button
            key={tipo.nome}
            type="button"
            className="chip chip--tipo"
            aria-pressed={tipos.includes(tipo.nome)}
            onClick={() => alternarTipo(tipo.nome)}
          >
            {tipo.nome}
          </button>
        ))}
      </div>

      {TIPOS_DE_TREINO.filter((tipo) => tipos.includes(tipo.nome)).map((tipo) => (
        <div key={tipo.nome} className="grupo-exercicios">
          <h3 className="grupo-exercicios__titulo">{tipo.nome}</h3>
          <div className="chips" role="group" aria-label={`Exercícios de ${tipo.nome}`}>
            {tipo.exercicios.map((nome) => {
              const noTreino = existentes.includes(nome);
              return (
                <button
                  key={nome}
                  type="button"
                  className="chip"
                  aria-pressed={noTreino || exercicios.includes(nome)}
                  disabled={noTreino}
                  title={noTreino ? "Já está no treino" : undefined}
                  onClick={() => alternarExercicio(nome)}
                >
                  {nome}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      <div className="campo-formulario seletor-exercicios__escrever">
        <label htmlFor="input-exercicio-personalizado">Outro exercício</label>
        <div className="campo-com-botao">
          <input
            id="input-exercicio-personalizado"
            type="text"
            placeholder="Escreva para buscar ou adicionar"
            autoComplete="off"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => {
              // Enter aqui adiciona o exercício, em vez de enviar o formulário inteiro.
              if (e.key === "Enter") {
                e.preventDefault();
                adicionarEscrito();
              }
            }}
          />
          <button
            id="btn-adicionar-exercicio-personalizado"
            type="button"
            className="btn btn--secundario"
            disabled={!texto.trim()}
            onClick={() => adicionarEscrito()}
          >
            <Icone nome="mais" className="btn__icone" /> Adicionar
          </button>
        </div>
        {sugestoes.length > 0 && (
          <div className="chips chips--sugestoes" role="group" aria-label="Sugestões">
            {sugestoes.map((nome) => (
              <button key={nome} type="button" className="chip chip--sugestao" onClick={() => adicionarEscrito(nome)}>
                + {nome}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="selecionados" aria-live="polite">
        <p className="selecionados__titulo">
          {total === 0
            ? "Nenhum exercício escolhido. Dá para adicionar depois, na tela do treino."
            : `${total} ${total === 1 ? "exercício" : "exercícios"} no treino`}
        </p>
        {total > 0 && (
          <ol id="lista-exercicios-escolhidos" className="selecionados__lista">
            {existentes.map((nome, indice) => (
              <li key={`existente-${indice}`} className="selecionado selecionado--existente">
                <span>{nome}</span>
                <span className="selecionado__etiqueta">já no treino</span>
              </li>
            ))}
            {exercicios.map((nome) => (
              <li key={nome} className="selecionado">
                <span>{nome}</span>
                <button
                  type="button"
                  className="selecionado__remover"
                  aria-label={`Tirar ${nome}`}
                  onClick={() => alternarExercicio(nome)}
                >
                  ×
                </button>
              </li>
            ))}
          </ol>
        )}
      </div>
    </fieldset>
  );
}
