"use client";

import Link from "next/link";
import { useRef } from "react";
import type { Produto } from "@/dominio/esquemas";
import { textoPreco } from "@/dominio/preco";
import { pecasEmDestaque } from "@/dominio/rascunho";
import { adicionar } from "@/estado/accoes";
import { useCatalogo, useEncomenda } from "@/estado/loja";
import { ligacaoPeca } from "../catalogo/ligacao";
import { Icone } from "../Icone";
import { ImagemPeca } from "../ImagemPeca";
import { porExtenso } from "../peca/NotaDeOrigem";
import { voarParaEncomenda } from "../voar";

/** A mesma ordem do cartaz que a loja usa nas redes sociais. */
const DO_CARTAZ = ["bomba-combustivel", "segmentos", "sensor-temperatura", "motor-gasolina", "radiador", "pistao-biela", "valvula-solenoide", "motor-arranque", "cambota", "filtro-oleo", "braco-suspensao", "casquilhos"];

/** O cartaz de perfil da Capita, redesenhado: doze peças sobre a base vermelha, cada uma pronta a pedir. */
export function Cartaz() {
  const { produtos } = useCatalogo();
  const pecas = pecasEmDestaque(produtos, DO_CARTAZ, 12);
  const publicado = produtos.find((p) => p.origem === "publicado" && p.preco !== null);
  return (
    <section className="cartaz" aria-labelledby="cartaz-titulo">
      <div className="margens relative">
        <h2 id="cartaz-titulo" className="titulo text-center text-[2.25rem] md:text-[4rem]">Temos todo tipo de peças e acessórios</h2>
        <p className="mx-auto mt-3 max-w-[46ch] text-center text-[1.0625rem] leading-snug md:text-[1.1875rem]">São as peças do cartaz da Capita. Toque no sinal mais para juntar à encomenda. Preço e stock por confirmar.</p>
        <ul className="mx-auto mt-7 grid max-w-[68rem] grid-cols-3 gap-2.5 md:mt-12 md:grid-cols-4 md:gap-6">
          {pecas.map((p) => <li key={p.id}><Mosaico produto={p} /></li>)}
        </ul>
        {publicado && <Publicado produto={publicado} />}
        <div className="mt-8 flex justify-center md:mt-10">
          <Link href="/catalogo/" className="botao botao-branco px-7">Ver o catálogo inteiro</Link>
        </div>
      </div>
    </section>
  );
}

function BotaoJuntar({ produto, origem, className }: { produto: Produto; origem: React.RefObject<HTMLElement | null>; className: string }) {
  const linha = useEncomenda().linhas.find((l) => l.chave === `produto:${produto.id}`);
  return (
    <button type="button" onClick={() => { voarParaEncomenda(origem.current); adicionar(produto.id); }} aria-label={linha ? `Juntar mais um: ${produto.nome}. Já tem ${linha.quantidade}` : `Juntar à encomenda: ${produto.nome}`} className={className}>
      {linha ? <span key={linha.quantidade} className="conta algarismos text-[1.0625rem] font-bold">{linha.quantidade}</span> : <Icone nome="mais" className="size-5.5" />}
    </button>
  );
}

function Mosaico({ produto }: { produto: Produto }) {
  const mosaico = useRef<HTMLElement>(null);
  const tem = useEncomenda().linhas.some((l) => l.chave === `produto:${produto.id}`);
  return (
    <article ref={mosaico} className="cartao cantos-suaves group relative flex h-full flex-col rounded-peca bg-branco shadow-[inset_0_0_0_1.5px_var(--color-vermelho)]">
      <div className="relative aspect-square">
        <div className="cartao__imagem absolute inset-0 p-[3%]"><ImagemPeca nome={produto.imagens[0]!} tamanhos="(min-width: 80rem) 15rem, (min-width: 48rem) 22vw, 30vw" className="size-full" /></div>
        <BotaoJuntar produto={produto} origem={mosaico} className={`absolute right-1.5 bottom-0 z-2 grid size-10 place-items-center rounded-controlo transition-colors before:absolute before:-inset-1 md:right-3 md:bottom-1 md:size-12 ${tem ? "bg-tinta text-branco" : "bg-vermelho text-branco hover:bg-vermelho-2"}`} />
      </div>
      <h3 className="px-2.5 pt-2 pb-3 text-[0.875rem] leading-[1.15] font-semibold md:px-4 md:pb-4 md:text-[1.125rem]">
        <Link href={ligacaoPeca(produto)} className="line-clamp-2 min-h-[2.3em] after:absolute after:inset-0 after:z-1 after:rounded-peca focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-3 focus-visible:after:outline-current">{produto.nome}</Link>
      </h3>
    </article>
  );
}

/** O único artigo com preço real: uma publicação do Facebook que passou a poder ser pedida. */
function Publicado({ produto }: { produto: Produto }) {
  const cartao = useRef<HTMLElement>(null);
  return (
    <article ref={cartao} className="cantos-suaves mx-auto mt-9 grid max-w-[68rem] overflow-hidden rounded-painel bg-branco text-tinta md:mt-14 md:grid-cols-[1fr_1.35fr]">
      <div className="aspect-[4/3] bg-bancada md:aspect-auto md:min-h-80"><ImagemPeca nome={produto.imagens[0]!} tamanhos="(min-width: 48rem) 28rem, 90vw" className="mx-auto size-full max-h-96" /></div>
      <div className="flex flex-col items-start justify-center gap-1 p-5 md:p-10">
        <h3 className="titulo text-[1.875rem] md:text-[2.75rem]"><Link href={ligacaoPeca(produto)} className="hover:underline">{produto.nome}</Link></h3>
        <p className="algarismos mt-1 text-[1.75rem] leading-tight font-bold md:text-[2.25rem]">{textoPreco(produto.preco)}</p>
        {produto.precoPublicadoEm && <p className="mt-2 max-w-[44ch] leading-snug">Artigo e preço verdadeiros, publicados pela Capita no Facebook a {porExtenso(produto.precoPublicadoEm)}. Aqui a mesma publicação já se pode pedir.</p>}
        <button type="button" className="botao botao-vermelho mt-5 w-full sm:w-auto" onClick={() => { voarParaEncomenda(cartao.current); adicionar(produto.id); }}>
          <Icone nome="mais" className="size-5" />
          Juntar à encomenda
        </button>
      </div>
    </article>
  );
}
