// Tela do cardio de um treino: metas, anéis de progresso e sessões.
// Com "rascunho", o treino ainda não tem cardio: a tela abre com o formulário da meta,
// e nada vai para o servidor até a meta ser salva.

import { useEffect, useRef, useState } from "react";
import AneisMeta from "../componentes/AneisMeta.jsx";
import Formulario, { Campo } from "../componentes/Formulario.jsx";
import Icone from "../componentes/Icone.jsx";
import { BotaoVoltar, CabecalhoSecao } from "../componentes/Layout.jsx";
import TabelaRegistros from "../componentes/TabelaRegistros.jsx";
import { useTreino, useTreinos } from "../estado/TreinosContext.jsx";
import { useAcao } from "../hooks/useAcao.js";
import { calcularKmCardio, calcularMinutosCardio, contarSessoesFeitas, formatarNumero, nomesDosDias } from "../lib/calculos.js";
import { numeroOuNulo, validarCardio, validarSessaoCardio } from "../lib/validacao.js";

const RASCUNHO = { modalidade: "", metaMinutos: null, metaKm: null, sessoes: [] };
const COLUNAS = [
  { chave: "tempo", titulo: "Tempo" },
  { chave: "distancia", titulo: "Distância" },
];
const textoOuTraco = (valor, unidade) => (valor === null ? "—" : `${formatarNumero(valor)} ${unidade}`);
const valorDoCampo = (valor) => (valor === null ? "" : String(valor));

export default function TelaCardio({ idTreino, rascunho, navegar }) {
  const treino = useTreino(idTreino);
  const { salvarCardio, adicionarSessao, marcarSessao, removerSessao } = useTreinos();
  const cardio = treino?.cardio ?? (rascunho ? RASCUNHO : null);
  // Só um formulário aberto por vez: "meta", "sessao" ou null.
  const [formulario, setFormulario] = useState(treino?.cardio ? null : "meta");
  const [repetindo, executar] = useAcao();

  useEffect(() => {
    if (!cardio) navegar("treino", { idTreino });
  }, [cardio, idTreino, navegar]);
  if (!cardio) return null;

  const { sessoes } = cardio;
  const ultima = sessoes.at(-1);
  const feitas = contarSessoesFeitas(cardio);
  const registros = sessoes.map((sessao, indice) => ({
    id: sessao.id,
    numero: indice + 1,
    feita: sessao.feita,
    valores: { tempo: textoOuTraco(sessao.minutos, "min"), distancia: textoOuTraco(sessao.km, "km") },
  }));

  // Cancelar uma meta que nunca foi salva descarta o rascunho e volta para o treino.
  function cancelarMeta() {
    if (treino.cardio) setFormulario(null);
    else navegar("treino", { idTreino });
  }

  return (
    <section id="tela-cardio" className="tela">
      <BotaoVoltar id="btn-voltar-treino-cardio" rotulo={treino.nome} aoClicar={() => navegar("treino", { idTreino })} />
      <header className="cabecalho-pagina cabecalho-pagina--com-acoes">
        <div>
          <span id="dias-cardio" className="etiqueta-dia etiqueta-dia--cardio">{nomesDosDias(treino)}</span>
          <h1 id="titulo-cardio" className="titulo-pagina">{cardio.modalidade || "Cardio"}</h1>
          <p id="treino-do-cardio" className="discreto">Cardio do {treino.nome}</p>
        </div>
        <div className="acoes-cabecalho">
          <button id="btn-editar-meta" className="btn btn--secundario" type="button" onClick={() => setFormulario("meta")}>
            <Icone nome="editar" className="btn__icone" /> Editar meta
          </button>
        </div>
      </header>

      <CabecalhoSecao titulo="Meta acumulada" />
      <AneisMeta
        minutos={calcularMinutosCardio(cardio)}
        metaMinutos={cardio.metaMinutos}
        km={calcularKmCardio(cardio)}
        metaKm={cardio.metaKm}
      />

      <CabecalhoSecao titulo="Sessões" contagem={sessoes.length} />
      <p id="progresso-sessoes" className="progresso-sessoes">
        {sessoes.length > 0 &&
          `${feitas} de ${sessoes.length} ${sessoes.length === 1 ? "sessão concluída" : "sessões concluídas"}` +
            (feitas < sessoes.length ? " — só as concluídas contam para a meta" : "")}
      </p>
      <TabelaRegistros
        idCorpo="corpo-tabela-sessoes"
        classe="tabela-series tabela-series--cardio"
        tituloNumero="Sessão"
        colunas={COLUNAS}
        registros={registros}
        rotulo="sessão"
        textoVazio="Nenhuma sessão registrada ainda."
        mensagemRemovido="Sessão removida."
        aoAlternar={(idSessao, feita) => marcarSessao(idTreino, idSessao, feita)}
        aoRemover={(idSessao) => removerSessao(idTreino, idSessao)}
      />

      <div className="acoes-tela">
        <button id="btn-nova-sessao" className="btn btn--primario" type="button" onClick={() => setFormulario("sessao")}>
          <Icone nome="mais" className="btn__icone" /> Registrar sessão
        </button>
        {ultima && (
          <button
            id="btn-repetir-sessao"
            className="btn btn--secundario"
            type="button"
            disabled={repetindo}
            onClick={() =>
              executar(() => adicionarSessao(idTreino, { minutos: ultima.minutos, km: ultima.km }), "Sessão registrada.")
            }
          >
            <Icone nome="repetir" className="btn__icone" /> Repetir última
          </button>
        )}
      </div>

      {formulario === "sessao" && (
        <FormularioSessao
          anterior={ultima}
          enviar={(dados) => adicionarSessao(idTreino, dados)}
          aoFechar={() => setFormulario(null)}
        />
      )}
      {formulario === "meta" && (
        <FormularioMeta
          cardio={cardio}
          enviar={(dados) => salvarCardio(idTreino, dados)}
          aoSalvar={() => setFormulario(null)}
          aoCancelar={cancelarMeta}
        />
      )}
    </section>
  );
}

function FormularioSessao({ anterior, enviar, aoFechar }) {
  const [tempo, setTempo] = useState(anterior ? valorDoCampo(anterior.minutos) : "");
  const [distancia, setDistancia] = useState(anterior ? valorDoCampo(anterior.km) : "");
  const campoTempo = useRef(null);

  function focarTempo() {
    campoTempo.current.focus();
    campoTempo.current.select();
  }
  useEffect(focarTempo, []);

  return (
    <div id="wrapper-form-nova-sessao" className="wrapper-formulario">
      <Formulario
        id="form-nova-sessao"
        idCancelar="btn-cancelar-nova-sessao"
        rotuloEnvio="Registrar"
        mensagemDeSucesso="Sessão registrada."
        validar={() => validarSessaoCardio(tempo, distancia)}
        enviar={() => enviar({ minutos: numeroOuNulo(tempo), km: numeroOuNulo(distancia) })}
        aoSalvar={focarTempo}
        aoCancelar={aoFechar}
      >
        <Campo
          ref={campoTempo}
          id="input-tempo-sessao"
          rotulo="Tempo (min)"
          type="number"
          step="1"
          min="0"
          inputMode="numeric"
          placeholder="Ex: 20"
          value={tempo}
          onChange={(e) => setTempo(e.target.value)}
        />
        <Campo
          id="input-distancia-sessao"
          rotulo="Distância (km)"
          type="number"
          step="0.1"
          min="0"
          inputMode="decimal"
          placeholder="Ex: 3.5"
          value={distancia}
          onChange={(e) => setDistancia(e.target.value)}
        />
      </Formulario>
    </div>
  );
}

// Abre com os valores atuais da meta; serve tanto para definir quanto para editar.
function FormularioMeta({ cardio, enviar, aoSalvar, aoCancelar }) {
  const [modalidade, setModalidade] = useState(cardio.modalidade);
  const [metaTempo, setMetaTempo] = useState(valorDoCampo(cardio.metaMinutos));
  const [metaDistancia, setMetaDistancia] = useState(valorDoCampo(cardio.metaKm));
  const campoModalidade = useRef(null);

  useEffect(() => campoModalidade.current.focus(), []);

  return (
    <div id="wrapper-form-meta" className="wrapper-formulario">
      <Formulario
        id="form-meta"
        idCancelar="btn-cancelar-meta"
        rotuloEnvio="Salvar meta"
        mensagemDeSucesso="Meta salva."
        validar={() => validarCardio(modalidade, metaTempo, metaDistancia)}
        enviar={() =>
          enviar({ modalidade, metaMinutos: numeroOuNulo(metaTempo), metaKm: numeroOuNulo(metaDistancia) })
        }
        aoSalvar={aoSalvar}
        aoCancelar={aoCancelar}
      >
        <Campo
          ref={campoModalidade}
          id="input-modalidade"
          rotulo="Modalidade"
          type="text"
          placeholder="Ex: Esteira"
          autoComplete="off"
          value={modalidade}
          onChange={(e) => setModalidade(e.target.value)}
        />
        <Campo
          id="input-meta-tempo"
          rotulo="Meta de tempo (min)"
          type="number"
          step="1"
          min="0"
          inputMode="numeric"
          placeholder="Deixe vazio para não usar"
          value={metaTempo}
          onChange={(e) => setMetaTempo(e.target.value)}
        />
        <Campo
          id="input-meta-distancia"
          rotulo="Meta de distância (km)"
          type="number"
          step="0.1"
          min="0"
          inputMode="decimal"
          placeholder="Deixe vazio para não usar"
          value={metaDistancia}
          onChange={(e) => setMetaDistancia(e.target.value)}
        />
      </Formulario>
    </div>
  );
}
