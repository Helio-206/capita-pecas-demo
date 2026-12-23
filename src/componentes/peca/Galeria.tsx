"use client";

import { useRef, useState, ViewTransition } from "react";
import type { Produto } from "@/dominio/esquemas";
import { ImagemPeca } from "../ImagemPeca";

/** As vistas passam com o dedo; os botões por baixo fazem o mesmo para rato e teclado. */
export function Galeria({ produto }: { produto: Produto }) {
  const fila = useRef<HTMLUListElement>(null);
  const [vista, setVista] = useState(0);
  // Um artigo sem fotografia mostra uma vista só, a dizer que falta.
  const vistas = produto.imagens.length ? produto.imagens : [undefined];
  const varias = vistas.length > 1;
  const mostrar = (i: number) => fila.current?.scrollTo({ left: i * fila.current.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  return (
    <div>
      <div className="cantos-suaves relative overflow-hidden rounded-painel bg-bancada">
        <ul ref={fila} tabIndex={varias ? 0 : undefined} aria-label={varias ? `Vistas de ${produto.nome}` : undefined} className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none]" onScroll={(e) => setVista(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
          {vistas.map((nome, i) => (
            <li key={nome ?? "sem"} className="aspect-square w-full shrink-0 snap-center">
              <ViewTransition name={i === 0 ? `peca-${produto.id}` : undefined} share="peca" default="none">
                <ImagemPeca nome={nome} alt={i === 0 ? produto.nome : `${produto.nome}, outra vista`} tamanhos="(min-width: 64rem) 40rem, (min-width: 48rem) 50vw, 100vw" prioridade={i === 0} className="size-full" />
              </ViewTransition>
            </li>
          ))}
        </ul>
      </div>
      {varias && (
        <div className="mt-3 flex gap-2" role="group" aria-label="Escolher vista">
          {vistas.map((nome, i) => (
            <button key={nome} type="button" onClick={() => mostrar(i)} aria-pressed={vista === i} aria-label={`Vista ${i + 1} de ${vistas.length}`} className="relative size-17 rounded-controlo bg-branco p-1.5 shadow-[inset_0_0_0_1px_var(--color-linha)] transition-shadow aria-pressed:shadow-[inset_0_0_0_2.5px_var(--color-tinta)]">
              <ImagemPeca nome={nome} tamanhos="68px" className="size-full" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
