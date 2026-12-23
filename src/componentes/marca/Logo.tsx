import { LOGO } from "./formas";

/** Redesenho vectorial do logótipo público, só para esta demonstração. */
export function Logo({ className = "", claro = false }: { className?: string; claro?: boolean }) {
  const letras = claro ? "#ffffff" : "#0f223d";
  const vermelho = claro ? "#ffffff" : "#e30613";
  return (
    <svg viewBox="6 2 238 96" role="img" aria-label="Capita Peças Comercial" className={className}>
      <path d={LOGO.engrenagem} fill={vermelho} />
      <g fillRule="evenodd" fill={letras}>
        <path d={LOGO.letras} />
        <path d={LOGO.linhas} />
        <path d={LOGO.comercioGeral} />
      </g>
      <path d={LOGO.pecasComercial} fill={vermelho} fillRule="evenodd" />
    </svg>
  );
}
