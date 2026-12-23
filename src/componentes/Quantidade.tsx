"use client";

import { QUANTIDADE_MAXIMA } from "@/dominio/encomenda";
import { Icone } from "./Icone";

/** − 2 + . Com uma unidade, o botão da esquerda passa a retirar o artigo. */
export function Quantidade({ valor, nome, aoMudar, aoRetirar, className = "" }: { valor: number; nome: string; aoMudar: (n: number) => void; aoRetirar: () => void; className?: string }) {
  const botao = "grid size-11 place-items-center rounded-[0.5rem] transition-colors hover:bg-bancada active:bg-linha disabled:opacity-35";
  return (
    <div role="group" aria-label={`Quantidade de ${nome}`} className={`inline-flex items-center rounded-controlo bg-branco shadow-[inset_0_0_0_1.5px_#8a97a8] ${className}`}>
      <button type="button" onClick={() => (valor > 1 ? aoMudar(valor - 1) : aoRetirar())} aria-label={valor > 1 ? `Menos um: ${nome}` : `Retirar ${nome}`} className={botao}>
        <Icone nome={valor > 1 ? "menos" : "lixo"} className="size-5" />
      </button>
      <span className="algarismos min-w-7 overflow-hidden text-center text-[1.0625rem] font-bold" aria-live="polite">
        <span key={valor} className="conta inline-block">{valor}</span>
      </span>
      <button type="button" onClick={() => aoMudar(valor + 1)} disabled={valor >= QUANTIDADE_MAXIMA} aria-label={`Mais um: ${nome}`} className={botao}>
        <Icone nome="mais" className="size-5" />
      </button>
    </div>
  );
}
