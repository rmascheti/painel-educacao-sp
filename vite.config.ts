import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// base relativa: o mesmo build funciona na Vercel, no GitHub Pages e em subpastas
export default defineConfig({ 
  base: "./",
  plugins: [react()],
  server: { watch: { ignored: ["**/dados/bruto/**", "**/dados/saida/**", "**/.venv/**"] } },
});
