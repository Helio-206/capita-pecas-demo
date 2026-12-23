"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { avaliarCompatibilidade } from "@/dominio/compatibilidade";
import type { Produto } from "@/dominio/esquemas";
import { ligacaoWhatsApp, mensagemConsulta } from "@/dominio/mensagem";
import { textoPreco } from "@/dominio/preco";
import { adicionar, mudarQuantidade, retirar } from "@/estado/accoes";
import { useCatalogo, useEncomenda, useLoja, useViatura } from "@/estado/loja";
import { CartaoPeca } from "../catalogo/CartaoPeca";
import { ultimoBotao, useFocoNaTroca } from "../foco";
import { Icone } from "../Icone";
import { Quantidade } from "../Quantidade";
import { FormularioViatura } from "../viatura/FormularioViatura";
import { voarParaEncomenda } from "../voar";
import { Galeria } from "./Galeria";
import { NotaDeOrigem } from "./NotaDeOrigem";

export function FichaPeca({ id, inicial }: { id: string; inicial?: Produto }) {
  const catalogo = useCatalogo();
  const loja = useLoja();
  const viatura = useViatura();
  const encomenda = useEncomenda();
  const galeria = useRef<HTMLDivElement>(null);
  const [indicar, setIndicar] = useState(false);
  const linha = encomenda.linhas.find((l) => l.chave === `produto:${id}`);
  const foco = useFocoNaTroca(Boolean(linha), ultimoBotao);

  const produto = catalogo.produtos.find((p) => p.id === id) ?? inicial;
  if (!produto) return <PecaRetirada />;

  const categoria = catalogo.categorias.find((c) => c.id === produto.categoria);
  const compatibilidade = avaliarCompatibilidade(produto, viatura);
  const whatsapp = loja.telefones.find((t) => t.whatsapp) ?? loja.telefones[0]!;
  const consulta = ligacaoWhatsApp(loja.indicativo, whatsapp.numero, mensagemConsulta({ peca: produto.nome, referencia: produto.referencia, viatura, notas: "" }));
  const outras = catalogo.produtos.filter((p) => p.categoria === produto.categoria && p.id !== produto.id).slice(0, 4);

  return (
    <div className="margens pt-3 pb-20 md:pt-6">
      <nav aria-label="Voltar">
        <Link href={categoria ? `/catalogo/${categoria.id}/` : "/catalogo/"} className="-ml-2 inline-flex min-h-11 items-center gap-1 pr-2 font-semibold hover:text-vermelho-2">
          <Icone nome="esquerda" className="size-5" />
          {categoria?.nome ?? "Catálogo"}
        </Link>
      </nav>

      <div className="mt-1 grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
        <div ref={galeria} className="md:sticky md:top-[calc(var(--topo)+1rem)] md:self-start"><Galeria produto={produto} /></div>

        <div className="flex min-w-0 flex-col">
          <h1 className="titulo text-[2.25rem] wrap-anywhere lg:text-[3.25rem]">{produto.nome}</h1>
          <p className="mt-2 text-[1.0625rem] text-tinta-2">{produto.resumo}</p>
          <div className="algarismos mt-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <p className="text-[1.5rem] leading-tight font-bold">{textoPreco(produto.preco)}</p>
            <p className="text-tinta-2">Referência {produto.referencia}</p>
          </div>

          <div {...foco} className={`mt-5 flex flex-col gap-2.5 sm:flex-row md:flex-col ${linha ? "" : "xl:flex-row"}`}>
            {linha ? (
              <div className="flex flex-1 flex-wrap items-center gap-3">
                <Quantidade valor={linha.quantidade} nome={produto.nome} aoMudar={(n) => mudarQuantidade(linha.chave, n)} aoRetirar={() => retirar(linha.chave, produto.nome)} className="h-13 px-1" />
                <Link href="/encomenda/" className="botao botao-vermelho flex-1 px-4 whitespace-nowrap">Ver encomenda</Link>
              </div>
            ) : (
              <button type="button" className="botao botao-vermelho flex-1" onClick={() => { voarParaEncomenda(galeria.current); adicionar(produto); }}>
                <Icone nome="mais" className="size-5" />
                Juntar à encomenda
              </button>
            )}
            <a href={consulta} target="_blank" rel="noopener noreferrer" className="botao botao-contorno flex-1">
              <Icone nome="whatsapp" className="size-5.5" />
              Perguntar no WhatsApp
            </a>
          </div>

          <div className="cantos-suaves mt-5 rounded-peca bg-branco p-4">
            <div className="flex gap-3">
              <Icone nome="viatura" className="mt-0.5" />
              <p className="min-w-0 flex-1 leading-snug font-medium wrap-anywhere">{compatibilidade.texto}</p>
            </div>
            <button type="button" onClick={() => setIndicar((v) => !v)} aria-expanded={indicar} aria-controls="viatura-da-peca" className="ligacao mt-1 ml-9 min-h-11">
              {indicar ? "Fechar" : compatibilidade.estado === "sem-viatura" ? "Indicar a minha viatura" : "Mudar viatura"}
            </button>
            <div id="viatura-da-peca" className="abre" data-aberto={indicar} inert={!indicar}>
              <div className="@container"><FormularioViatura className="pt-2 pb-1 @sm:grid-cols-2 @xl:grid-cols-[1fr_1fr_8.5rem]" /></div>
            </div>
          </div>

          <NotaDeOrigem produto={produto} className="mt-4" />

          <h2 className="titulo mt-10 text-[1.625rem]">Para que serve</h2>
          <p className="mt-2 max-w-[60ch] text-[1.0625rem]">{produto.descricao}</p>

          {produto.sinais.length > 0 && (
            <>
              <h2 className="titulo mt-9 text-[1.625rem]">Sinais de que está a falhar</h2>
              <ul className="mt-3 flex flex-col gap-2.5">
                {produto.sinais.map((s) => <li key={s} className="flex gap-3 text-[1.0625rem] leading-snug"><Icone nome="aviso" className="mt-px size-5.5 text-vermelho" />{s}</li>)}
              </ul>
            </>
          )}
          {produto.confirmar.length > 0 && (
            <>
              <h2 className="titulo mt-9 text-[1.625rem]">Confirme antes de comprar</h2>
              <ul className="mt-3 flex flex-col gap-2.5">
                {produto.confirmar.map((s) => <li key={s} className="flex gap-3 text-[1.0625rem] leading-snug"><Icone nome="certo" className="mt-px size-5.5" />{s}</li>)}
              </ul>
            </>
          )}
        </div>
      </div>

      {outras.length > 0 && (
        <section aria-labelledby="outras" className="mt-16 md:mt-24">
          <h2 id="outras" className="titulo mb-5 text-[1.875rem] md:text-[2.5rem]">Também em {categoria?.nome.toLowerCase()}</h2>
          <ul className="duas-colunas gap-x-3 gap-y-7 sm:gap-x-5 md:grid-cols-4">
            {outras.map((p) => <li key={p.id}><CartaoPeca produto={p} nivel="h3" /></li>)}
          </ul>
        </section>
      )}
    </div>
  );
}

function PecaRetirada() {
  return (
    <div className="margens py-16">
      <h1 className="titulo text-[2.25rem]">Esta peça já não está no catálogo</h1>
      <p className="mt-3 max-w-[50ch]">Pode ter sido retirada, ou ter sido criada noutro telemóvel. O vendedor continua a poder ajudar.</p>
      <Link href="/catalogo/" className="botao botao-vermelho mt-6">Ver o catálogo</Link>
    </div>
  );
}
