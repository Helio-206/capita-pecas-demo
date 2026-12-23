import type { CSSProperties } from "react";

/**
 * A engrenagem do logótipo. `dentes` (0 a 3) fecha a abertura, um dente por cada dado do pedido;
 * `volta` roda-a, em graus. É decorativa: quem a usa escreve o significado em texto.
 * As formas estão em FormasDaMarca.
 */
export function Engrenagem({ dentes = 0, volta = 0, gira = false, inclinada = true, className = "" }: { dentes?: number; volta?: number; gira?: boolean; inclinada?: boolean; className?: string }) {
  return (
    <svg viewBox={inclinada ? "-122 -101 244 202" : "-101 -101 202 202"} aria-hidden="true" focusable="false" fill="currentColor" className={`engrenagem ${gira ? "engrenagem--gira" : ""} ${className}`} style={{ "--volta": volta } as CSSProperties}>
      <g transform={inclinada ? "matrix(1.13 0 -.39 1 0 0)" : undefined}>
        <g className="engrenagem__roda">
          <use href="#roda-aberta" />
          {[0, 1, 2].map((i) => (
            <use key={i} href={`#roda-dente-${i}`} className="engrenagem__dente" data-no-sitio={i < dentes} />
          ))}
        </g>
      </g>
    </svg>
  );
}
