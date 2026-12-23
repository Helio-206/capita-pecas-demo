"use client";

import Link from "next/link";
import type { Linha } from "@/dominio/encomenda";
import { textoPreco } from "@/dominio/preco";
import { mudarQuantidade, retirar } from "@/estado/accoes";
import { useProduto } from "@/estado/loja";
import { ligacaoPeca } from "../catalogo/ligacao";
import { Icone } from "../Icone";
import { ImagemPeca } from "../ImagemPeca";
import { Quantidade } from "../Quantidade";

export function LinhaEncomenda({ linha }: { linha: Linha }) {
  const produto = useProduto(linha.tipo === "produto" ? linha.produtoId : "");
  const nome = linha.tipo === "livre" ? linha.descricao : (produto?.nome ?? "Artigo retirado do catálogo");
  return (
    <li className="flex flex-wrap gap-3.5 py-4 sm:gap-5">
      <div className="cantos-suaves grid size-21 shrink-0 place-items-center rounded-peca bg-bancada p-1 sm:size-24">
        {produto ? <ImagemPeca nome={produto.imagens[0]} tamanhos="96px" className="size-full" /> : <Icone nome="imagem" className="size-8 text-tinta-2" />}
      </div>
      <div className="flex min-w-0 flex-[1_1_10rem] flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
        <div className="min-w-0">
          <h2 className="text-[1.0625rem] leading-tight font-bold wrap-anywhere">{produto ? <Link href={ligacaoPeca(produto)} className="hover:underline">{nome}</Link> : nome}</h2>
          <p className="algarismos mt-0.5 text-[0.9375rem] text-tinta-2">
            {linha.tipo === "livre" ? (linha.referencia ? `Referência gravada: ${linha.referencia}` : "Peça fora do catálogo") : produto ? textoPreco(produto.preco) : "Retire esta linha ou pergunte ao vendedor"}
          </p>
        </div>
        <Quantidade valor={linha.quantidade} nome={nome} aoMudar={(n) => mudarQuantidade(linha.chave, n)} aoRetirar={() => retirar(linha.chave, nome)} className="shrink-0 self-start sm:self-center" />
      </div>
    </li>
  );
}
