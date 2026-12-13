// Formulário reutilizado por todos os cadastros (treino, exercício, série, meta e sessão).
// Ele cuida do fluxo comum: validar → enviar → "Salvando..." → sucesso ou erro.
// Os campos ficam com o componente pai, que os passa como children e informa:
//   validar()   devolve a mensagem de erro ou null (funções de lib/validacao.js)
//   enviar()    devolve a Promise da operação (do estado global)
//   aoSalvar()  o que fazer depois do sucesso, com o resultado da operação

import { useState } from "react";
import { useToast } from "../estado/ToastContext.jsx";

export default function Formulario({
  id,
  validar,
  enviar,
  aoSalvar,
  aoCancelar,
  idCancelar,
  rotuloEnvio,
  mensagemDeSucesso,
  children,
}) {
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);
  const mostrarToast = useToast();

  async function aoEnviar(evento) {
    evento.preventDefault();
    const erroDeValidacao = validar();
    if (erroDeValidacao) {
      setErro(erroDeValidacao);
      return;
    }

    setErro(null);
    setEnviando(true);
    try {
      const resultado = await enviar();
      mostrarToast(mensagemDeSucesso);
      aoSalvar?.(resultado);
    } catch (falha) {
      setErro(falha.message); // os campos continuam com o que o usuário digitou
    } finally {
      setEnviando(false); // único lugar em que o estado de envio é desligado
    }
  }

  // Enquanto envia, os botões ficam desabilitados: com o botão de envio desabilitado,
  // nem o Enter reenvia o formulário.
  return (
    <form id={id} className="formulario" noValidate onSubmit={aoEnviar} aria-busy={enviando}>
      {children}
      {erro && (
        <p id={id.replace("form-", "erro-")} className="erro-formulario">
          {erro}
        </p>
      )}
      <div className="acoes-formulario">
        <button type="button" id={idCancelar} className="btn btn--secundario" onClick={aoCancelar} disabled={enviando}>
          Cancelar
        </button>
        <button type="submit" className="btn btn--primario" disabled={enviando}>
          {enviando ? "Salvando..." : rotuloEnvio}
        </button>
      </div>
    </form>
  );
}

// Campo com rótulo, usado dentro dos formulários. As demais props vão para o <input>.
export function Campo({ id, rotulo, ...propsDoInput }) {
  return (
    <div className="campo-formulario">
      <label htmlFor={id}>{rotulo}</label>
      <input id={id} {...propsDoInput} />
    </div>
  );
}
