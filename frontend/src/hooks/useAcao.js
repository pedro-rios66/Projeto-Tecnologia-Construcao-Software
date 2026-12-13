// Hook para ações de um clique (marcar, remover, repetir, excluir). Cada componente que
// o usa tem o próprio estado "executando", usado para desabilitar o botão e impedir o
// clique duplo. O erro vai para o toast, porque não há formulário onde mostrá-lo.

import { useCallback, useState } from "react";
import { useToast } from "../estado/ToastContext.jsx";

export function useAcao() {
  const [executando, setExecutando] = useState(false);
  const mostrarToast = useToast();

  // Devolve true se a operação deu certo e false se falhou.
  const executar = useCallback(async (operacao, mensagemDeSucesso) => {
    setExecutando(true);
    try {
      await operacao();
      if (mensagemDeSucesso) mostrarToast(mensagemDeSucesso);
      return true;
    } catch (erro) {
      mostrarToast(erro.message, "erro");
      return false;
    } finally {
      setExecutando(false);
    }
  }, [mostrarToast]);

  return [executando, executar];
}
