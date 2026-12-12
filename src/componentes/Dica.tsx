import { useId, useState, type ReactNode } from "react";

export type ItemDica = { termo: string; texto: ReactNode; cores?: string[] };
type Props = {
  sobre: string;
  /** Ideia principal, em uma frase curta. */
  resumo: ReactNode;
  /** Termos explicados, com as cores da legenda quando houver. */
  itens?: ItemDica[];
  /** Cuidado na leitura. Usar só quando muda a interpretação. */
  atencao?: ReactNode;
  /** Data dos dados. */
  dados?: string;
  /** Uma observação curta, como o que o clique faz. */
  nota?: string;
};

/** Mantém o cartão dentro da janela: desloca para a esquerda ou abre para cima. */
function encaixar(el: HTMLElement | null) {
  if (!el || getComputedStyle(el.parentElement!).position === "static") return;
  const r = el.getBoundingClientRect();
  const sobra = r.right - (document.documentElement.clientWidth - 16);
  if (sobra > 0) el.style.marginLeft = `${-sobra}px`;
  if (r.bottom > innerHeight && r.top > r.height + 40) Object.assign(el.style, { top: "auto", bottom: "100%" });
}

/** Ícone ⓘ com explicação. Abre com o mouse, o teclado ou o toque; Esc fecha. */
export function Dica({ sobre, resumo, itens, atencao, dados, nota }: Props) {
  const [aberta, setAberta] = useState(false);
  const id = useId();
  return (
    <span className="dica" onMouseEnter={() => setAberta(true)} onMouseLeave={() => setAberta(false)}>
      <button
        type="button"
        aria-label={`Sobre: ${sobre}`}
        aria-describedby={aberta ? id : undefined}
        onFocus={() => setAberta(true)}
        onBlur={() => setAberta(false)}
        onClick={() => setAberta(true)}
        onKeyDown={(e) => e.key === "Escape" && setAberta(false)}
      >i</button>
      {aberta && (
        <span role="tooltip" id={id} ref={encaixar}>
          <span className="resumo">{resumo}</span>
          {itens && (
            <span className="itens">
              {itens.map((i) => (
                <span key={i.termo}>
                  {i.cores && <span className="cores" aria-hidden="true">{i.cores.map((c) => <i key={c} style={{ background: c }} />)}</span>}
                  <span><b>{i.termo}</b> {i.texto}</span>
                </span>
              ))}
            </span>
          )}
          {atencao && <span className="atencao"><b>Atenção</b> {atencao}</span>}
          {(nota || dados) && <span className="rodape">{nota && <span>{nota}</span>}{dados && <span>Dados: {dados}</span>}</span>}
        </span>
      )}
    </span>
  );
}
