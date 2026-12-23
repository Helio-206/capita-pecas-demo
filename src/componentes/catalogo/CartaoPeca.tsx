"use client";

import Link from "next/link";
import { useRef, ViewTransition } from "react";
import type { Produto } from "@/dominio/esquemas";
import { textoPreco } from "@/dominio/preco";
import { adicionar, mudarQuantidade, retirar } from "@/estado/accoes";
import { useEncomenda } from "@/estado/loja";
import { ultimoBotao, useFocoNaTroca } from "../foco";
import { Icone } from "../Icone";
import { ImagemPeca } from "../ImagemPeca";
import { Quantidade } from "../Quantidade";
import { voarParaEncomenda } from "../voar";
import { ligacaoPeca } from "./ligacao";

export function CartaoPeca({ produto, prioridade = false, tamanhos = "(min-width: 80rem) 17rem, (min-width: 48rem) 30vw, 46vw", nivel: Titulo = "h2" }: { produto: Produto; prioridade?: boolean; tamanhos?: string; nivel?: "h2" | "h3" }) {
  const cartao = useRef<HTMLElement>(null);
  const linha = useEncomenda().linhas.find((l) => l.chave === `produto:${produto.id}`);
  const foco = useFocoNaTroca(Boolean(linha), ultimoBotao);
  return (
    <article ref={cartao} className="cartao group relative flex flex-col gap-2.5">
      <div className="cantos-suaves relative aspect-square rounded-peca bg-bancada">
        <ViewTransition name={`peca-${produto.id}`} share="peca" default="none">
          <div className="cartao__imagem absolute inset-0">
            <ImagemPeca nome={produto.imagens[0]} tamanhos={tamanhos} prioridade={prioridade} className="size-full" />
          </div>
        </ViewTransition>
        <p className={`absolute top-2.5 left-2.5 rounded-md px-2 py-0.5 text-[0.8125rem] font-semibold ${produto.origem === "publicado" ? "bg-vermelho text-branco" : "bg-branco text-tinta"}`}>
          {produto.origem !== "publicado" ? "Exemplo" : produto.precoPublicadoEm ? "Publicado pela loja" : "Artigo da loja"}
        </p>
        <div {...foco} className="absolute right-2 bottom-2 z-2">
          {linha ? (
            <Quantidade valor={linha.quantidade} nome={produto.nome} aoMudar={(n) => mudarQuantidade(linha.chave, n)} aoRetirar={() => retirar(linha.chave, produto.nome)} className="cresce" />
          ) : (
            <button type="button" onClick={() => { voarParaEncomenda(cartao.current); adicionar(produto); }} aria-label={`Juntar à encomenda: ${produto.nome}`} className="botao size-12 min-h-0 bg-branco p-0 text-tinta shadow-[inset_0_0_0_1.5px_var(--color-tinta)] hover:bg-vermelho hover:text-branco hover:shadow-none">
              <Icone nome="mais" />
            </button>
          )}
        </div>
      </div>
      <div className="flex flex-col gap-0.5 px-0.5">
        <Titulo className="text-[1.0625rem] leading-tight font-bold wrap-anywhere">
          <Link href={ligacaoPeca(produto)} className="after:absolute after:inset-0 after:z-1 after:rounded-peca hover:text-vermelho-2 focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-3 focus-visible:after:outline-tinta">
            {produto.nome}
          </Link>
        </Titulo>
        <p className="algarismos text-[0.9375rem] font-medium">{textoPreco(produto.preco)}</p>
        <p className="algarismos text-[0.8125rem] text-tinta-2">{produto.referencia}</p>
      </div>
    </article>
  );
}
