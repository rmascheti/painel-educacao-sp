import { useId, useState, type ReactNode } from "react";

/** Ícone ⓘ com explicação. Abre com o mouse, o teclado ou o toque; Esc fecha. */
export function Dica({ sobre, children }: { sobre: string; children: ReactNode }) {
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
      {aberta && <span role="tooltip" id={id}>{children}</span>}
    </span>
  );
}
