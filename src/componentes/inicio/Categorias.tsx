"use client";

import Link from "next/link";
import { useState } from "react";
import { contarPorCategoria } from "@/dominio/catalogo";
import { useCatalogo } from "@/estado/loja";
import { ImagemPeca } from "../ImagemPeca";
import { Engrenagem } from "../marca/Engrenagem";

/** Índice em letras grandes. No computador, a peça da linha apontada aparece ao lado, dentro da engrenagem. */
export function Categorias() {
  const { categorias, produtos } = useCatalogo();
  const contas = contarPorCategoria(produtos);
  const [actual, setActual] = useState(0);
  return (
    <section className="margens pb-16 md:pb-28" aria-labelledby="categorias-titulo">
      <h2 id="categorias-titulo" className="sr-only">Categorias</h2>
      <div className="lg:grid lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        <ul className="border-t border-linha">
          {categorias.map((c, i) => (
            <li key={c.id} className="border-b border-linha">
              <Link href={`/catalogo/${c.id}/`} onPointerEnter={() => setActual(i)} onFocus={() => setActual(i)} className="categoria group flex items-center gap-4 py-2 lg:py-3.5">
                <span className="min-w-0 flex-1">
                  <span className="titulo block text-[1.75rem] transition-colors group-hover:text-vermelho-2 lg:text-[3.25rem]">{c.nome}</span>
                  <span className="algarismos mt-0.5 block text-[0.9375rem] leading-snug text-tinta-2">{c.resumo}</span>
                </span>
                <span className="algarismos hidden text-[1.25rem] font-semibold lg:block" aria-hidden="true">{contas[c.id] ?? 0}</span>
                <ImagemPeca nome={c.imagem} tamanhos="80px" className="size-20 shrink-0 lg:hidden" />
              </Link>
            </li>
          ))}
        </ul>
        <div className="sticky top-[calc(var(--topo)+2rem)] hidden aspect-square self-start lg:block" aria-hidden="true">
          <Engrenagem volta={actual * 30} className="absolute inset-0 size-full text-vermelho" />
          {categorias.map((c, i) => (
            <div key={c.id} data-actual={i === actual} className="categoria__vista absolute inset-[9%]"><ImagemPeca nome={c.imagem} tamanhos="34rem" className="size-full" /></div>
          ))}
        </div>
      </div>
    </section>
  );
}
