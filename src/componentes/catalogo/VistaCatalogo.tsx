"use client";

import { useId, useMemo, type MouseEvent } from "react";
import viaturas from "#dados/viaturas.json";
import { contarPorCategoria, escreverFiltros, ordensDisponiveis, procurar, type Filtros, type Ordem } from "@/dominio/catalogo";
import { interpretarPesquisa, nomeViatura, viaturaVazia } from "@/dominio/viatura";
import { armazens, useCatalogo, useViatura } from "@/estado/loja";
import { mostrarAviso } from "@/estado/avisos";
import { ficheiro } from "@/caminho";
import { Icone } from "../Icone";
import { CartaoPeca } from "./CartaoPeca";
import { PedirPorPalavras } from "./PedirPorPalavras";
import { SemResultados } from "./SemResultados";

/** O endereço diz sempre o que está no ecrã: dá para partilhar um filtro pelo WhatsApp. */
export function enderecoCatalogo(f: Filtros) {
  const procura = escreverFiltros({ ...f, categoria: "" });
  return `/catalogo/${f.categoria ? `${f.categoria}/` : ""}${procura ? `?${procura}` : ""}`;
}

export function VistaCatalogo({ filtros, aoMudar }: { filtros: Filtros; aoMudar: (f: Filtros, modo: "escolha" | "escrita") => void }) {
  const id = useId();
  const catalogo = useCatalogo();
  const viatura = useViatura();
  const lida = useMemo(() => interpretarPesquisa(filtros.q, viaturas.marcas), [filtros.q]);
  const resultado = useMemo(() => procurar(catalogo, { ...filtros, q: lida.termos }), [catalogo, filtros, lida]);
  const contas = useMemo(() => contarPorCategoria(catalogo.produtos), [catalogo]);
  const categoria = catalogo.categorias.find((c) => c.id === filtros.categoria);
  const ordens = ordensDisponiveis(catalogo.produtos);
  const total = resultado.produtos.length;

  // Ligações verdadeiras: sem JavaScript, ou com Ctrl+clique, abrem a página dessa categoria.
  const escolher = (novo: Partial<Filtros>) => {
    const f = { ...filtros, ...novo };
    return {
      href: ficheiro(enderecoCatalogo(f)),
      onClick: (e: MouseEvent) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        aoMudar(f, "escolha");
      },
    };
  };
  const filtro = "relative flex min-h-11 shrink-0 items-center gap-2 rounded-controlo px-3.5 font-semibold whitespace-nowrap transition-colors lg:w-full lg:justify-between lg:whitespace-normal";
  const estilo = (activo: boolean) => `${filtro} ${activo ? "bg-tinta text-branco" : "bg-branco text-tinta shadow-[inset_0_0_0_1px_var(--color-linha)] hover:shadow-[inset_0_0_0_1.5px_var(--color-tinta)] lg:bg-transparent lg:shadow-none lg:hover:bg-bancada lg:hover:shadow-none"}`;

  return (
    <div className="margens pt-6 pb-20 md:pt-10">
      <div className="mb-5 flex flex-col gap-1 md:mb-8">
        <h1 className="titulo text-[2.5rem] md:text-[3.75rem]">{categoria?.nome ?? "Catálogo"}</h1>
        <p className="text-tinta-2">{categoria ? categoria.resumo : "Motores, peças e acessórios"}. Artigos de exemplo, com preço e stock por confirmar.</p>
      </div>

      <div className="lg:grid lg:grid-cols-[16rem_1fr] lg:gap-10">
        <aside className="lg:sticky lg:top-[calc(var(--topo)+1rem)] lg:max-h-[calc(100dvh-var(--topo)-2rem)] lg:self-start lg:overflow-y-auto lg:overscroll-contain lg:pr-1 lg:pb-4">
          <form role="search" onSubmit={(e) => { e.preventDefault(); (document.activeElement as HTMLElement | null)?.blur(); }}>
            <label htmlFor={`${id}-q`} className="sr-only">Procurar no catálogo</label>
            <div className="relative">
              <Icone nome="procurar" className="pointer-events-none absolute top-1/2 left-3.5 size-5.5 -translate-y-1/2 text-tinta-2" />
              <input
                id={`${id}-q`} name="q" type="search" className="campo pr-12 pl-11.5 [&::-webkit-search-cancel-button]:hidden" placeholder="Nome ou referência" maxLength={80} autoComplete="off" enterKeyHint="search"
                value={filtros.q} onChange={(e) => aoMudar({ ...filtros, q: e.target.value }, "escrita")}
              />
              {filtros.q && (
                <button type="button" onClick={() => aoMudar({ ...filtros, q: "" }, "escolha")} aria-label="Limpar pesquisa" className="absolute top-1 right-1 grid size-11 place-items-center rounded-controlo hover:bg-bancada">
                  <Icone nome="fechar" className="size-5" />
                </button>
              )}
            </div>
          </form>

          <nav aria-label="Categorias" className="deslizar mt-3 lg:mt-5">
            <ul className="flex gap-2 lg:flex-col lg:gap-0.5">
              <li>
                <a {...escolher({ categoria: "", tipo: "" })} aria-current={!categoria ? "true" : undefined} className={estilo(!categoria)}>
                  Tudo <span className="algarismos text-[0.875rem] font-medium opacity-75">{catalogo.produtos.length}</span>
                </a>
              </li>
              {catalogo.categorias.map((c) => (
                <li key={c.id}>
                  <a {...escolher({ categoria: c.id, tipo: "" })} aria-current={c.id === categoria?.id ? "true" : undefined} className={estilo(c.id === categoria?.id)}>
                    {c.nome} <span className="algarismos text-[0.875rem] font-medium opacity-75">{contas[c.id] ?? 0}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {categoria && categoria.tipos.length > 1 && (
            <nav aria-label="Tipo de peça" className="deslizar mt-2 lg:mt-5 lg:border-t lg:border-linha lg:pt-4">
              <p className="mb-1 hidden px-3.5 font-bold lg:block">Tipo de peça</p>
              <ul className="flex gap-2 lg:flex-col lg:gap-0.5">
                {[{ id: "", nome: "Todos os tipos" }, ...categoria.tipos].map((t) => (
                  <li key={t.id}>
                    <a {...escolher({ tipo: t.id })} aria-current={t.id === filtros.tipo ? "true" : undefined} className={`${filtro} ${t.id === filtros.tipo ? "text-tinta underline decoration-vermelho decoration-3 underline-offset-6" : "text-tinta-2 hover:text-tinta"}`}>{t.nome}</a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </aside>

        <section aria-label="Artigos" className="mt-4 lg:mt-0">
          {lida.viatura && nomeViatura(lida.viatura) !== nomeViatura(viatura) && (
            <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-peca bg-branco py-3 pr-3 pl-4">
              <p className="min-w-52 flex-1 leading-snug">Procura para <strong className="font-bold">{nomeViatura(lida.viatura)}</strong>? Guarde a viatura e ela segue com o pedido.</p>
              <button type="button" className="botao botao-tinta min-h-11 px-4" onClick={() => { armazens.viatura.definir({ ...viaturaVazia, ...lida.viatura }); mostrarAviso("Viatura guardada"); }}>Guardar viatura</button>
            </div>
          )}

          <div className="mb-4 flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <p role="status" className="algarismos flex-[1_1_6rem] leading-snug">
              <strong className="font-bold">{total}</strong> {total === 1 ? "artigo" : "artigos"}
              {resultado.aproximado && <> {total === 1 ? "parecido" : "parecidos"} com “{lida.termos}”</>}
              {resultado.parcial && <> perto de “{lida.termos}”</>}
            </p>
            <label className="flex max-w-full items-center gap-2 text-[0.9375rem]">
              <span className="sr-only sm:not-sr-only">Ordenar</span>
              <select id={`${id}-ordem`} className="campo min-h-11 w-auto min-w-0 py-1.5 pr-10 text-[0.9375rem] font-semibold" value={ordens.some((o) => o.id === filtros.ordem) ? filtros.ordem : "relevancia"} onChange={(e) => aoMudar({ ...filtros, ordem: e.target.value as Ordem }, "escolha")}>
                {ordens.map((o) => <option key={o.id} value={o.id}>{o.nome}</option>)}
              </select>
            </label>
          </div>

          {total > 0 ? (
            <>
              <ul className="duas-colunas gap-x-3 gap-y-7 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4">
                {resultado.produtos.map((p, i) => <li key={p.id}><CartaoPeca produto={p} prioridade={i < 4} /></li>)}
              </ul>
              {lida.termos && <PedirPorPalavras key={lida.termos} termos={lida.termos} certo={!resultado.parcial && !resultado.aproximado} />}
            </>
          ) : (
            <SemResultados key={lida.termos} termos={lida.termos} categoria={categoria?.nome} aoLimpar={() => aoMudar({ ...filtros, q: "", categoria: "", tipo: "" }, "escolha")} />
          )}
        </section>
      </div>
    </div>
  );
}
