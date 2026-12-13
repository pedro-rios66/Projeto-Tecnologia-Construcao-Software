// Formulário de treino, o mesmo componente para criar e para editar:
// sem a prop "treino" ele cria (POST); com ela, vem preenchido e altera (PUT).

import { useState } from "react";
import Formulario, { Campo } from "../componentes/Formulario.jsx";
import SeletorDias from "../componentes/SeletorDias.jsx";
import SeletorExercicios from "../componentes/SeletorExercicios.jsx";
import { useTreinos } from "../estado/TreinosContext.jsx";
import { diaSemanaDeHoje } from "../lib/calculos.js";
import { descreverTipos, tiposDosExercicios } from "../lib/catalogo.js";
import { validarDiasTreino, validarNomeTreino } from "../lib/validacao.js";

export default function TelaFormularioTreino({ treino, aoSalvar, aoCancelar }) {
  const editando = Boolean(treino);
  const { criarTreino, atualizarTreino, adicionarExercicio } = useTreinos();
  const existentes = treino?.exercicios.map((e) => e.nome) ?? [];

  // Componentes controlados: o valor de cada campo vive no estado, e o input só o exibe.
  const [nome, setNome] = useState(treino?.nome ?? "");
  const [descricao, setDescricao] = useState(treino?.descricao ?? "");
  // Ao criar, já deixa hoje marcado, que é o dia mais provável.
  const [dias, setDias] = useState(treino?.dias ?? [diaSemanaDeHoje()]);
  // Na edição, já abre os tipos dos exercícios que o treino tem.
  const [tipos, setTipos] = useState(() => tiposDosExercicios(existentes));
  const [exercicios, setExercicios] = useState([]); // só os novos
  // Enquanto o usuário não escrever a descrição, ela acompanha os tipos escolhidos.
  const [descricaoEscrita, setDescricaoEscrita] = useState(Boolean(treino?.descricao));

  function mudarTipos(novos) {
    setTipos(novos);
    if (!descricaoEscrita) setDescricao(descreverTipos(novos));
  }

  async function enviar() {
    const dados = { nome, descricao, dias: [...dias].sort((a, b) => a - b) };
    // Criar: treino e exercícios vão juntos e são gravados na mesma transação.
    if (!editando) return criarTreino({ ...dados, exercicios });

    // Editar: o PUT só altera os dados do treino; os exercícios novos entram pelo
    // sub-recurso, um por vez. Os que já estão no treino são pulados, então se algum
    // falhar e o usuário salvar de novo, nada é duplicado.
    let salvo = await atualizarTreino(treino.id, dados);
    for (const novo of exercicios.filter((e) => !existentes.includes(e))) {
      salvo = await adicionarExercicio(treino.id, { nome: novo });
    }
    return salvo;
  }

  return (
    <section id={editando ? "tela-editar-treino" : "tela-novo-treino"} className="tela">
      <header className="cabecalho-pagina">
        <p className="sobretitulo">{editando ? treino.nome : "Cadastro"}</p>
        <h1 className="titulo-pagina">{editando ? "Editar treino" : "Novo treino"}</h1>
      </header>
      <Formulario
        id={editando ? "form-editar-treino" : "form-novo-treino"}
        idCancelar={editando ? "btn-cancelar-editar-treino" : "btn-cancelar-novo-treino"}
        rotuloEnvio={editando ? "Salvar alterações" : "Criar treino"}
        mensagemDeSucesso={editando ? "Treino atualizado." : "Treino criado."}
        validar={() => validarNomeTreino(nome) || validarDiasTreino(dias)}
        enviar={enviar}
        aoSalvar={aoSalvar}
        aoCancelar={aoCancelar}
      >
        <Campo
          id="input-nome-treino"
          rotulo="Nome"
          autoFocus
          type="text"
          placeholder="Ex: Treino A"
          autoComplete="off"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
        />
        <SeletorDias dias={dias} aoMudar={setDias} />
        <SeletorExercicios
          tipos={tipos}
          aoMudarTipos={mudarTipos}
          exercicios={exercicios.filter((e) => !existentes.includes(e))}
          aoMudarExercicios={setExercicios}
          existentes={existentes}
        />
        <Campo
          id="input-descricao-treino"
          rotulo="Descrição (opcional)"
          type="text"
          placeholder="Ex: Peito + Tríceps"
          autoComplete="off"
          value={descricao}
          onChange={(e) => {
            setDescricao(e.target.value);
            setDescricaoEscrita(e.target.value !== ""); // apagou tudo: volta a acompanhar os tipos
          }}
        />
      </Formulario>
    </section>
  );
}
