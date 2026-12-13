// Tela de um exercício: séries, melhor série e progresso. Usa os dados já carregados
// pela tela do treino, sem nova consulta.

import { useEffect, useRef, useState } from "react";
import Formulario, { Campo } from "../componentes/Formulario.jsx";
import Icone from "../componentes/Icone.jsx";
import { BotaoVoltar, CabecalhoSecao } from "../componentes/Layout.jsx";
import TabelaRegistros from "../componentes/TabelaRegistros.jsx";
import { useTreino, useTreinos } from "../estado/TreinosContext.jsx";
import { useAcao } from "../hooks/useAcao.js";
import { encontrarMelhorSerie, formatarNumero } from "../lib/calculos.js";
import { validarSerie } from "../lib/validacao.js";

const COLUNAS = [
  { chave: "peso", titulo: "Peso" },
  { chave: "reps", titulo: "Reps" },
];

export default function TelaExercicio({ idTreino, idExercicio, navegar }) {
  const treino = useTreino(idTreino);
  const exercicio = treino?.exercicios.find((e) => e.id === idExercicio);
  const { adicionarSerie, marcarSerie, removerSerie } = useTreinos();
  const [formularioAberto, setFormularioAberto] = useState(false);
  const [repetindo, executar] = useAcao();

  // Exercício que não existe mais (removido em outra aba, por exemplo): volta ao treino.
  useEffect(() => {
    if (!exercicio) navegar("treino", { idTreino });
  }, [exercicio, idTreino, navegar]);
  if (!exercicio) return null;

  const { series } = exercicio;
  const ultima = series.at(-1);
  const melhor = encontrarMelhorSerie(exercicio);
  const feitas = series.filter((s) => s.feita).length;
  const faltam = series.length - feitas;

  const registros = series.map((serie) => ({
    id: serie.id,
    numero: serie.numero,
    feita: serie.feita,
    valores: { peso: `${formatarNumero(serie.peso)} kg`, reps: serie.repeticoes },
  }));

  return (
    <section id="tela-exercicio" className="tela">
      <BotaoVoltar id="btn-voltar-treino" rotulo={treino.nome} aoClicar={() => navegar("treino", { idTreino })} />
      <header className="cabecalho-pagina">
        <p className="sobretitulo">Exercício</p>
        <h1 id="titulo-exercicio" className="titulo-pagina">{exercicio.nome}</h1>
      </header>

      {melhor && (
        <div className="painel-exercicio">
          <div id="destaque-melhor-serie" className="destaque">
            <span className="destaque__icone-fundo">
              <Icone nome="haltere" className="destaque__icone" />
            </span>
            <div>
              <p className="destaque__rotulo">Melhor série</p>
              <p className="destaque__valor">
                <strong id="melhor-serie-peso">{formatarNumero(melhor.peso)}</strong> kg &times;{" "}
                <strong id="melhor-serie-reps">{melhor.repeticoes} {melhor.repeticoes === 1 ? "rep" : "reps"}</strong>
              </p>
            </div>
          </div>
          <div id="progresso-series" className="progresso-series">
            <p className="progresso-series__texto">
              {feitas} de {series.length} séries feitas{faltam > 0 ? ` (faltam ${faltam})` : " — concluído!"}
            </p>
            <div className="progresso-series__barra">
              <span className="progresso-series__preenchido" style={{ width: `${Math.round((feitas / series.length) * 100)}%` }} />
            </div>
          </div>
        </div>
      )}

      <CabecalhoSecao titulo="Séries" contagem={series.length} />

      <TabelaRegistros
        idCorpo="corpo-tabela-series"
        classe="tabela-series"
        tituloNumero="Série"
        colunas={COLUNAS}
        registros={registros}
        rotulo="série"
        textoVazio="Nenhuma série registrada ainda."
        mensagemRemovido="Série removida."
        aoAlternar={(idSerie, feita) => marcarSerie(idTreino, idExercicio, idSerie, feita)}
        aoRemover={(idSerie) => removerSerie(idTreino, idExercicio, idSerie)}
      />

      <div className="acoes-tela">
        <button id="btn-nova-serie" className="btn btn--primario" type="button" onClick={() => setFormularioAberto(true)}>
          <Icone nome="mais" className="btn__icone" /> Adicionar série
        </button>
        {ultima && (
          <button
            id="btn-repetir-serie"
            className="btn btn--secundario"
            type="button"
            disabled={repetindo}
            onClick={() =>
              executar(
                () => adicionarSerie(idTreino, idExercicio, { peso: ultima.peso, repeticoes: ultima.repeticoes }),
                "Série registrada."
              )
            }
          >
            <Icone nome="repetir" className="btn__icone" /> Repetir última
          </button>
        )}
      </div>

      {formularioAberto && (
        <FormularioSerie
          anterior={ultima}
          enviar={(dados) => adicionarSerie(idTreino, idExercicio, dados)}
          aoFechar={() => setFormularioAberto(false)}
        />
      )}
    </section>
  );
}

// Abre com os valores da última série (em geral a próxima repete a anterior) e continua
// aberto depois de salvar, com o foco nas repetições, o campo que mais varia.
function FormularioSerie({ anterior, enviar, aoFechar }) {
  const [peso, setPeso] = useState(anterior ? String(anterior.peso) : "");
  const [repeticoes, setRepeticoes] = useState(anterior ? String(anterior.repeticoes) : "");
  const campoPeso = useRef(null);
  const campoRepeticoes = useRef(null);

  useEffect(() => {
    campoPeso.current.focus();
    campoPeso.current.select();
  }, []);

  return (
    <div id="wrapper-form-nova-serie" className="wrapper-formulario">
      <Formulario
        id="form-nova-serie"
        idCancelar="btn-cancelar-nova-serie"
        rotuloEnvio="Adicionar"
        mensagemDeSucesso="Série registrada."
        validar={() => validarSerie(peso, repeticoes)}
        enviar={() => enviar({ peso: Number(peso), repeticoes: Number(repeticoes) })}
        aoSalvar={() => {
          campoRepeticoes.current.focus();
          campoRepeticoes.current.select();
        }}
        aoCancelar={aoFechar}
      >
        <Campo
          ref={campoPeso}
          id="input-peso-serie"
          rotulo="Peso (kg)"
          type="number"
          step="0.5"
          min="0"
          inputMode="decimal"
          placeholder="Ex: 60"
          value={peso}
          onChange={(e) => setPeso(e.target.value)}
        />
        <Campo
          ref={campoRepeticoes}
          id="input-repeticoes-serie"
          rotulo="Repetições"
          type="number"
          step="1"
          min="0"
          inputMode="numeric"
          placeholder="Ex: 10"
          value={repeticoes}
          onChange={(e) => setRepeticoes(e.target.value)}
        />
      </Formulario>
    </div>
  );
}
