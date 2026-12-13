// Estado global dos treinos: guarda a cópia local dos dados da API e é o único ponto
// da interface que chama a API. Os componentes leem o estado e chamam as operações
// pelo hook useTreinos(); nenhum deles importa api.js.
//
// Fluxo de toda operação: componente → operação (aqui) → API → despachar(ação)
// → reducer devolve o estado novo → o React redesenha quem usa o estado.

import { createContext, useCallback, useContext, useMemo, useReducer, useRef } from "react";
import * as api from "../api.js";

const estadoInicial = { treinos: [], statusLista: "carregando", erroLista: null };

// O reducer é a única função que muda o estado. Ele não altera o estado anterior:
// devolve um objeto novo, e é por perceber o objeto novo que o React redesenha a tela.
function reducer(estado, acao) {
  switch (acao.tipo) {
    case "lista/carregando":
      return { ...estado, statusLista: "carregando", erroLista: null };
    case "lista/carregada":
      return { treinos: acao.treinos, statusLista: "pronta", erroLista: null };
    case "lista/erro":
      return { ...estado, statusLista: "erro", erroLista: acao.mensagem };
    case "treino/salvo": {
      // Toda escrita da API devolve o treino inteiro: basta substituí-lo (ou adicioná-lo).
      const existe = estado.treinos.some((t) => t.id === acao.treino.id);
      const treinos = existe
        ? estado.treinos.map((t) => (t.id === acao.treino.id ? acao.treino : t))
        : [...estado.treinos, acao.treino];
      return { ...estado, treinos };
    }
    case "treino/excluido":
      return { ...estado, treinos: estado.treinos.filter((t) => t.id !== acao.id) };
    default:
      throw new Error(`Ação desconhecida: ${acao.tipo}`);
  }
}

const TreinosContext = createContext(null);

export function TreinosProvider({ children }) {
  const [estado, despachar] = useReducer(reducer, estadoInicial);
  // Conta as escritas. Uma lista pedida antes de uma escrita pode chegar depois dela,
  // já desatualizada; nesse caso ela é descartada (a tela de lista a pede de novo ao abrir).
  const escritas = useRef(0);

  const carregarTreinos = useCallback(async () => {
    const escritasAntes = escritas.current;
    despachar({ tipo: "lista/carregando" });
    try {
      const treinos = await api.fetchWorkouts();
      if (escritas.current === escritasAntes) despachar({ tipo: "lista/carregada", treinos });
    } catch (erro) {
      despachar({ tipo: "lista/erro", mensagem: erro.message });
    }
  }, []);

  // Executa uma chamada da API que devolve um treino e guarda o resultado no estado.
  // Os erros não são tratados aqui: sobem para o componente, que decide como mostrá-los.
  const executar = useCallback(async (chamada, ...argumentos) => {
    const treino = await chamada(...argumentos);
    escritas.current += 1;
    despachar({ tipo: "treino/salvo", treino });
    return treino;
  }, []);

  const operacoes = useMemo(() => ({
    carregarTreinos,
    carregarTreino: (id) => executar(api.fetchWorkout, id),
    criarTreino: (dados) => executar(api.createWorkout, dados),
    atualizarTreino: (id, dados) => executar(api.updateWorkout, id, dados),
    excluirTreino: async (id) => {
      await api.deleteWorkout(id);
      escritas.current += 1;
      despachar({ tipo: "treino/excluido", id });
    },
    adicionarExercicio: (id, dados) => executar(api.addExercise, id, dados),
    removerExercicio: (id, idExercicio) => executar(api.removeExercise, id, idExercicio),
    adicionarSerie: (id, idExercicio, dados) => executar(api.addSet, id, idExercicio, dados),
    marcarSerie: (id, idExercicio, idSerie, feita) =>
      executar(api.updateSet, id, idExercicio, idSerie, { feita }),
    removerSerie: (id, idExercicio, idSerie) => executar(api.removeSet, id, idExercicio, idSerie),
    salvarCardio: (id, dados) => executar(api.saveCardio, id, dados),
    adicionarSessao: (id, dados) => executar(api.addSession, id, dados),
    marcarSessao: (id, idSessao, feita) => executar(api.updateSession, id, idSessao, { feita }),
    removerSessao: (id, idSessao) => executar(api.removeSession, id, idSessao),
  }), [carregarTreinos, executar]);

  const valor = useMemo(() => ({ ...estado, ...operacoes }), [estado, operacoes]);
  return <TreinosContext.Provider value={valor}>{children}</TreinosContext.Provider>;
}

export function useTreinos() {
  const contexto = useContext(TreinosContext);
  if (!contexto) throw new Error("useTreinos precisa estar dentro de <TreinosProvider>.");
  return contexto;
}

// Atalho para o treino de um id, ou undefined se ele não estiver no estado.
export function useTreino(idTreino) {
  const { treinos } = useTreinos();
  return treinos.find((t) => t.id === idTreino);
}
