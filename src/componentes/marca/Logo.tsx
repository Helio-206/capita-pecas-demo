/** Redesenho vectorial do logótipo público, só para esta demonstração. As formas estão em FormasDaMarca. */
export function Logo({ className = "", claro = false }: { className?: string; claro?: boolean }) {
  const letras = claro ? "#ffffff" : "#0f223d";
  const vermelho = claro ? "#ffffff" : "#e30613";
  return (
    <svg viewBox="6 2 238 96" role="img" aria-label="Capita Peças Comercial" className={className}>
      <use href="#logo-roda" fill={vermelho} />
      <use href="#logo-letras" fill={letras} />
      <use href="#logo-pecas" fill={vermelho} />
    </svg>
  );
}
