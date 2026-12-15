// Gera dist-unico/painel.html: o painel inteiro em um arquivo só, que abre
// com duplo clique (file://), sem servidor e sem internet.
// Uso: npm run unico
import { build } from "vite";
import react from "@vitejs/plugin-react";
import { readFileSync, writeFileSync, readdirSync, rmSync, copyFileSync } from "node:fs";
import { join } from "node:path";

const saida = "dist-unico";
rmSync(saida, { recursive: true, force: true });

await build({
  configFile: false,
  base: "./",
  logLevel: "warn",
  plugins: [react()],
  build: {
    outDir: saida,
    assetsInlineLimit: () => true, // fontes e imagens viram data: URI
    cssCodeSplit: false,
    modulePreload: false,
    rolldownOptions: { output: { codeSplitting: false } },
    chunkSizeWarningLimit: 5000,
  },
});

const icone = "data:image/svg+xml;base64," + readFileSync("public/icone.svg").toString("base64");
const pasta = join(saida, "assets");
const arquivos = readdirSync(pasta);
const ler = (sufixo) => {
  const nome = arquivos.find((a) => a.endsWith(sufixo));
  return readFileSync(join(pasta, nome), "utf8");
};
const js = ler(".js").replace(/<\/script/gi, "<\\/script").replaceAll("./icone.svg", icone);
const css = ler(".css");

let html = readFileSync(join(saida, "index.html"), "utf8")
  .replace(/<script type="module"[^>]*><\/script>\s*/, "")
  .replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`)
  .replace(/href="\.\/icone\.svg"/, `href="${icone}"`)
  .replace("</body>", () => `<script type="module">${js}</script>\n</body>`);

writeFileSync(join(saida, "painel.html"), html);
rmSync(pasta, { recursive: true });
rmSync(join(saida, "index.html"));
rmSync(join(saida, "icone.svg"));
// o botão "Baixar regras" aponta para ./regras-de-negocio-e-etl.pdf: fica ao lado
copyFileSync("public/regras-de-negocio-e-etl.pdf", join(saida, "regras-de-negocio-e-etl.pdf"));
console.log(`${saida}/painel.html: ${(html.length / 1e6).toFixed(1)} MB`);
