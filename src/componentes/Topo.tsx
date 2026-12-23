"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ligacaoTelefone } from "@/dominio/mensagem";
import { useLoja } from "@/estado/loja";
import { Icone } from "./Icone";
import { Logo } from "./marca/Logo";
import { abrirPesquisa } from "./pesquisa/DialogoPesquisa";
import { RodaDaEncomenda } from "./RodaDaEncomenda";

const LIGACOES = [
  { href: "/catalogo/", nome: "Catálogo" },
  { href: "/assistente/", nome: "Consultar por viatura", curto: "Viatura" },
  { href: "/#loja", nome: "Onde estamos" },
];

export function Topo() {
  const caminho = usePathname();
  const loja = useLoja();
  const telefone = loja.telefones[0]!;
  return (
    <header className="sticky top-0 z-40 bg-papel" style={{ viewTransitionName: "topo" }}>
      <div className="margens flex h-(--topo) items-center gap-4 xl:gap-8">
        <Link href="/" aria-label="Capita Peças Comercial, página inicial" className="-ml-1 flex h-full min-w-0 items-center px-1">
          <Logo className="h-11 w-auto max-w-full md:h-14" />
        </Link>
        <nav aria-label="Principal" className="hidden h-full md:block">
          <ul className="flex h-full">
            {LIGACOES.map(({ href, nome, curto }) => {
              const aqui = href !== "/#loja" && caminho.startsWith(href);
              return (
                <li key={href} className="relative">
                  {/* A página de erro é feita sem saber o endereço: só o atributo pode mudar, nunca a estrutura. */}
                  <Link href={href} aria-current={aqui ? "page" : undefined} suppressHydrationWarning className="peer flex h-full items-center px-2.5 font-semibold whitespace-nowrap hover:text-vermelho-2 lg:px-3.5">
                    {curto ? <><span className="xl:hidden">{curto}</span><span className="hidden xl:inline">{nome}</span></> : nome}
                  </Link>
                  <span aria-hidden="true" className="dente absolute top-0 left-1/2 hidden -translate-x-1/2 peer-aria-[current=page]:block" />
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-1 whitespace-nowrap xl:gap-2">
          <button type="button" onClick={abrirPesquisa} className="botao min-h-11 px-3 hover:bg-bancada" aria-label="Procurar peça">
            <Icone nome="procurar" />
            <span className="hidden lg:inline">Procurar</span>
          </button>
          <a href={ligacaoTelefone(loja.indicativo, telefone.numero)} className="botao algarismos min-h-11 px-3 hover:bg-bancada" aria-label={`Ligar para ${telefone.numero}`}>
            <Icone nome="telefone" />
            <span className="hidden xl:inline">{telefone.numero}</span>
          </a>
          <Link href="/encomenda/" aria-current={caminho.startsWith("/encomenda") ? "page" : undefined} suppressHydrationWarning className="botao hidden min-h-11 px-3 hover:bg-bancada md:inline-flex">
            <RodaDaEncomenda className="size-8" />
            Encomenda
          </Link>
        </div>
      </div>
    </header>
  );
}
