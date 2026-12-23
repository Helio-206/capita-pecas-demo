import type { Produto } from "@/dominio/esquemas";
import { notaDeOrigem } from "@/dominio/origem";

export function NotaDeOrigem({ produto, className = "" }: { produto: Produto; className?: string }) {
  return <p className={`border-l-4 border-linha pl-3.5 text-[0.9375rem] leading-snug text-tinta-2 ${className}`}>{notaDeOrigem(produto)}</p>;
}
