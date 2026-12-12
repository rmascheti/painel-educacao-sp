/** Lista suspensa com rótulo. */
export function Escolha({ rotulo, opcoes, valor, aoMudar }: { rotulo: string; opcoes: string[]; valor: string; aoMudar: (v: string) => void }) {
  return (
    <label className="escolha">
      {rotulo}:
      <select value={valor} onChange={(e) => aoMudar(e.target.value)}>{opcoes.map((o) => <option key={o}>{o}</option>)}</select>
    </label>
  );
}
