"use client";

import { completude, totalArtigos } from "@/dominio/encomenda";
import { useEncomenda, useViatura } from "@/estado/loja";
import { Engrenagem } from "./marca/Engrenagem";

/** Ícone da encomenda: roda um dente por cada artigo e fecha à medida que o pedido fica completo. */
export function RodaDaEncomenda({ className = "" }: { className?: string }) {
  const encomenda = useEncomenda();
  const viatura = useViatura();
  const total = totalArtigos(encomenda);
  return (
    <span data-destino-encomenda className={`relative grid shrink-0 place-items-center ${className}`}>
      <Engrenagem inclinada={false} dentes={completude(encomenda, viatura).dentes} volta={total * 30} className="absolute inset-0 size-full text-vermelho" />
      <span className="algarismos relative text-[0.8125rem] leading-none font-bold" aria-hidden="true">{total > 0 ? total : ""}</span>
      <span className="sr-only">{total === 0 ? "vazia," : `${total} ${total === 1 ? "artigo" : "artigos"},`}</span>
    </span>
  );
}
