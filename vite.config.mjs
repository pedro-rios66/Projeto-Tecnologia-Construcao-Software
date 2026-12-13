import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// A interface fica em frontend/. Em desenvolvimento (npm run dev), o Vite serve a
// interface com recarga automática e encaminha /api para o servidor Python.
// No build (npm run build), gera frontend/dist, que o próprio servidor Python serve.
export default defineConfig({
  root: "frontend",
  plugins: [react()],
  build: { outDir: "dist", emptyOutDir: true },
  server: { proxy: { "/api": "http://127.0.0.1:3000" } },
});
