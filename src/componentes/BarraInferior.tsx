"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Icone } from "./Icone";
import { RodaDaEncomenda } from "./RodaDaEncomenda";

const DESTINOS: { href: string; nome: string; icone: ReactNode; aqui: (c: string) => boolean }[] = [
  { href: "/", nome: "Início", icone: <Icone nome="casa" className="size-6.5" />, aqui: (c) => c === "/" },
  { href: "/catalogo/", nome: "Catálogo", icone: <Icone nome="catalogo" className="size-6.5" />, aqui: (c) => c.startsWith("/catalogo") || c.startsWith("/pecas") },
  { href: "/assistente/", nome: "Viatura", icone: <Icone nome="viatura" className="size-6.5" />, aqui: (c) => c.startsWith("/assistente") },
  { href: "/encomenda/", nome: "Encomenda", icone: <RodaDaEncomenda className="size-6.5 scale-115" />, aqui: (c) => c.startsWith("/encomenda") },
];

export function BarraInferior() {
  const caminho = usePathname();
  const actual = DESTINOS.findIndex((d) => d.aqui(caminho));
  return (
    <nav aria-label="Atalhos" className="fixed inset-x-0 bottom-0 z-40 border-t border-linha bg-branco pb-[env(safe-area-inset-bottom)] md:hidden" style={{ viewTransitionName: "barra" }}>
      <span aria-hidden="true" className="pointer-events-none absolute top-[-1px] left-0 flex w-1/4 justify-center transition-[translate,opacity] duration-600 ease-mola" style={{ translate: `${Math.max(0, actual) * 100}% 0`, opacity: actual < 0 ? 0 : 1 }}>
        <span className="dente" />
      </span>
      <ul className="grid grid-cols-4">
        {DESTINOS.map(({ href, nome, icone }, i) => (
          <li key={href}>
            <Link href={href} aria-current={i === actual ? "page" : undefined} className="flex h-17 flex-col items-center justify-center gap-1 text-[0.8125rem] leading-none font-semibold text-tinta-2 aria-[current=page]:text-tinta">
              {icone}
              {nome}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
