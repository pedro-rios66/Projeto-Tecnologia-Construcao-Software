// Confirmação curta (toast), disponível para qualquer componente por useToast().
// É um exemplo de estado compartilhado por Context: quem mostra a mensagem não precisa
// receber nada por props.

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

const TEMPO_DO_TOAST_MS = 3500;
const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState({ mensagem: "", tipo: "sucesso", visivel: false });
  const temporizador = useRef(null);

  const mostrarToast = useCallback((mensagem, tipo = "sucesso") => {
    setToast({ mensagem, tipo, visivel: true });
    clearTimeout(temporizador.current);
    temporizador.current = setTimeout(
      () => setToast((atual) => ({ ...atual, visivel: false })),
      TEMPO_DO_TOAST_MS
    );
  }, []);

  useEffect(() => () => clearTimeout(temporizador.current), []);

  return (
    <ToastContext.Provider value={mostrarToast}>
      {children}
      <div
        id="toast"
        className={toast.tipo === "erro" ? "toast toast--erro" : "toast"}
        role="status"
        aria-live="polite"
        hidden={!toast.visivel}
      >
        {toast.mensagem}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const mostrarToast = useContext(ToastContext);
  if (!mostrarToast) throw new Error("useToast precisa estar dentro de <ToastProvider>.");
  return mostrarToast;
}
