import { DENTES_EM_FALTA, ENGRENAGEM_ABERTA, LOGO } from "./formas";

/** Os desenhos da marca, escritos uma só vez por página. O logótipo e as engrenagens apontam para aqui. */
export function FormasDaMarca() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" className="absolute">
      <defs>
        <path id="roda-aberta" d={ENGRENAGEM_ABERTA} />
        {DENTES_EM_FALTA.map((d, i) => <path key={d} id={`roda-dente-${i}`} d={d} />)}
        <path id="logo-roda" d={LOGO.engrenagem} />
        <path id="logo-pecas" d={LOGO.pecasComercial} fillRule="evenodd" />
        <path id="logo-letras" d={LOGO.letras + LOGO.linhas + LOGO.comercioGeral} fillRule="evenodd" />
      </defs>
    </svg>
  );
}
