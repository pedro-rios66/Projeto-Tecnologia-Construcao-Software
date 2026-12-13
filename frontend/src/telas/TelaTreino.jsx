// Tela de um treino: consulta o treino na API, mostra métricas, exercícios e cardio,
// e permite editar ou excluir o treino.

import { useEffect, useRef, useState } from "react";
import { CartaoCardio } from "../componentes/Cronograma.jsx";
import { Carregando, ErroConsulta, EstadoVazio } from "../componentes/Estados.jsx";
import Formulario, { Campo } from "../componentes/Formulario.jsx";
import Icone from "../componentes/Icone.jsx";
import { BotaoVoltar, CabecalhoSecao } from "../componentes/Layout.jsx";
import { CartaoExercicio, PainelMetricas } from "../componentes/Treino.jsx";
import { useToast } from "../estado/ToastContext.jsx";
import { useTreino, useTreinos } from "../estado/TreinosContext.jsx";
import { useAcao } from "../hooks/useAcao.js";
import { nomesDosDias } from "../lib/calculos.js";
import { validarNomeExercicio } from "../lib/validacao.js";

// jaAtualizado: o treino acabou de ser salvo e o estado já tem a versão do servidor,
// então a tela abre sem consultar a API de novo.
export default function TelaTreino({ idTreino, jaAtualizado, navegar }) {
  const treino = useTreino(idTreino);
  const { carregarTreino, excluirTreino, removerExercicio } = useTreinos();
  const mostrarToast = useToast();
  const [consulta, setConsulta] = useState({ status: jaAtualizado ? "pronta" : "carregando" });
  const [tentativa, setTentativa] = useState(0);
  const [formularioAberto, setFormularioAberto] = useState(false);
  const [excluindo, executar] = useAcao();

  useEffect(() => {
    if (jaAtualizado && tentativa === 0) return;
    let ativa = true; // vira false se o usuário sair da tela antes de a resposta chegar

    async function consultar() {
      setConsulta({ status: "carregando" });
      try {
        await carregarTreino(idTreino);
        if (ativa) setConsulta({ status: "pronta" });
      } catch (erro) {
        if (!ativa) return;
        if (erro.status === 404) { // treino que não existe mais: volta para um estado conhecido
          mostrarToast(erro.message, "erro");
          navegar("treinos");
        } else {
          setConsulta({ status: "erro", mensagem: erro.message });
        }
      }
    }

    consultar();
    return () => { ativa = false; };
  }, [idTreino, jaAtualizado, tentativa, carregarTreino, mostrarToast, navegar]);

  async function excluir() {
    if (!window.confirm(`Excluir "${treino.nome}" com todos os exercícios, séries e cardio?`)) return;
    if (await executar(() => excluirTreino(idTreino), "Treino excluído.")) navegar("treinos");
  }

  return (
    <section id="tela-treino" className="tela">
      <BotaoVoltar id="btn-voltar-treinos" rotulo="Treinos" aoClicar={() => navegar("treinos")} />

      <div id="estado-treino" aria-live="polite" aria-busy={consulta.status === "carregando"}>
        {consulta.status === "carregando" && <Carregando texto="Carregando treino..." />}
        {consulta.status === "erro" && (
          <ErroConsulta mensagem={consulta.mensagem} aoTentarNovamente={() => setTentativa((n) => n + 1)} />
        )}
      </div>

      {consulta.status === "pronta" && treino && (
        <div id="conteudo-treino">
          <header className="cabecalho-pagina cabecalho-pagina--com-acoes">
            <div>
              <span id="dia-treino" className="etiqueta-dia">{nomesDosDias(treino)}</span>
              <h1 id="titulo-treino" className="titulo-pagina">{treino.nome}</h1>
              <p id="descricao-treino" className="discreto">{treino.descricao || "Sem descrição"}</p>
            </div>
            <div className="acoes-cabecalho">
              <button
                id="btn-editar-treino"
                className="btn btn--secundario"
                type="button"
                onClick={() => navegar("editar-treino", { idTreino })}
              >
                <Icone nome="editar" className="btn__icone" /> Editar
              </button>
              <button id="btn-excluir-treino" className="btn btn--perigo" type="button" disabled={excluindo} onClick={excluir}>
                <Icone nome="lixeira" className="btn__icone" /> {excluindo ? "Excluindo..." : "Excluir"}
              </button>
            </div>
          </header>

          {treino.exercicios.length > 0 && <PainelMetricas treino={treino} />}

          <CabecalhoSecao titulo="Exercícios" contagem={treino.exercicios.length}>
            <button id="btn-novo-exercicio" className="btn btn--secundario btn--pequeno" type="button" onClick={() => setFormularioAberto(true)}>
              <Icone nome="mais" className="btn__icone" /> Adicionar
            </button>
          </CabecalhoSecao>
          {formularioAberto && (
            <FormularioExercicio idTreino={idTreino} aoFechar={() => setFormularioAberto(false)} />
          )}
          <div id="lista-exercicios" className="lista">
            {treino.exercicios.length === 0 ? (
              <EstadoVazio
                texto="Nenhum exercício adicionado ainda."
                acao={{ rotulo: "+ Adicionar exercício", aoClicar: () => setFormularioAberto(true) }}
              />
            ) : (
              treino.exercicios.map((exercicio, indice) => (
                <CartaoExercicio
                  key={exercicio.id}
                  exercicio={exercicio}
                  posicao={indice + 1}
                  aoAbrir={() => navegar("exercicio", { idExercicio: exercicio.id })}
                  aoRemover={() => removerExercicio(idTreino, exercicio.id)}
                />
              ))
            )}
          </div>

          <CabecalhoSecao titulo="Cardio" />
          <div id="bloco-cardio-treino">
            {treino.cardio ? (
              <CartaoCardio treino={treino} aoAbrir={() => navegar("cardio", { idTreino })} />
            ) : (
              <button className="botao-tracejado" type="button" onClick={() => navegar("cardio", { idTreino, rascunho: true })}>
                + Adicionar cardio
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

// Continua aberto depois de salvar, para cadastrar o exercício seguinte.
function FormularioExercicio({ idTreino, aoFechar }) {
  const { adicionarExercicio } = useTreinos();
  const [nome, setNome] = useState("");
  const campo = useRef(null);

  useEffect(() => campo.current.focus(), []);

  return (
    <div id="wrapper-form-novo-exercicio" className="wrapper-formulario">
      <Formulario
        id="form-novo-exercicio"
        idCancelar="btn-cancelar-novo-exercicio"
        rotuloEnvio="Adicionar"
        mensagemDeSucesso="Exercício adicionado."
        validar={() => validarNomeExercicio(nome)}
        enviar={() => adicionarExercicio(idTreino, { nome })}
        aoSalvar={() => {
          setNome("");
          campo.current.focus();
        }}
        aoCancelar={aoFechar}
      >
        <Campo
          ref={campo}
          id="input-nome-exercicio"
          rotulo="Nome do exercício"
          type="text"
          placeholder="Ex: Supino Reto"
          autoComplete="off"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
        />
      </Formulario>
    </div>
  );
}
