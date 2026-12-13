// Ponto de entrada: monta o React na página. Os providers ficam acima do App para que
// qualquer componente alcance o estado dos treinos e o toast.

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { ToastProvider } from "./estado/ToastContext.jsx";
import { TreinosProvider } from "./estado/TreinosContext.jsx";
import "@fontsource-variable/inter"; // fonte empacotada pelo Vite, sem depender de CDN
import "./estilos.css";

createRoot(document.getElementById("raiz")).render(
  <StrictMode>
    <ToastProvider>
      <TreinosProvider>
        <App />
      </TreinosProvider>
    </ToastProvider>
  </StrictMode>
);
