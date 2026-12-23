"use client";

import Link from "next/link";
import { useDeferredValue, useId, useMemo, useRef, useState } from "react";
import { filtrosVazios, procurar } from "@/dominio/catalogo";
import type { Catalogo, Produto } from "@/dominio/esquemas";
import { formatarKwanzas, lerKwanzas, textoPreco } from "@/dominio/preco";
import { artigoNovo, guardarArtigo } from "@/dominio/rascunho";
import { mudarCatalogo } from "@/estado/rascunho";
import { ligacaoPeca } from "../catalogo/ligacao";
import { Icone } from "../Icone";
import { ImagemPeca } from "../ImagemPeca";
import { EditorArtigo } from "./EditorArtigo";

export function ListaArtigos({ catalogo, pronto }: { catalogo: Catalogo; pronto: boolean }) {
  const id = useId();
  const [q, setQ] = useState("");
  const [categoria, setCategoria] = useState("");
  const [emEdicao, setEmEdicao] = useState<{ artigo: Produto; novo: boolean } | null>(null);
  const adiada = useDeferredValue(q);
  const { produtos } = useMemo(() => procurar(catalogo, { ...filtrosVazios, q: adiada, categoria }), [catalogo, adiada, categoria]);
  const conta = useRef<HTMLParagraphElement>(null);
  const fechar = () => {
    setEmEdicao(null);
    // A janela devolve o foco ao botão "Editar". Se o artigo foi retirado, esse botão já não existe.
    requestAnimationFrame(() => { if (document.activeElement === document.body) conta.current?.focus({ preventScroll: true }); });
  };

  return (
    <>
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <div className="relative flex-1">
          <label htmlFor={`${id}-q`} className="sr-only">Procurar artigo</label>
          <Icone nome="procurar" className="pointer-events-none absolute top-1/2 left-3.5 size-5.5 -translate-y-1/2 text-tinta-2" />
          <input id={`${id}-q`} type="search" className="campo pl-11.5" placeholder="Nome ou referência" autoComplete="off" maxLength={80} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <label className="sm:w-64">
          <span className="sr-only">Categoria</span>
          <select className="campo" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
            <option value="">Todas as categorias</option>
            {catalogo.categorias.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        </label>
        <button type="button" disabled={!pronto} className="botao botao-vermelho" onClick={() => setEmEdicao({ artigo: artigoNovo(catalogo, categoria), novo: true })}><Icone nome="mais" className="size-5" />Novo artigo</button>
      </div>

      <p ref={conta} tabIndex={-1} role="status" className="algarismos mt-4 w-fit text-tinta-2">{produtos.length} {produtos.length === 1 ? "artigo" : "artigos"}</p>
      {produtos.length === 0 ? (
        <p className="mt-4 rounded-peca bg-bancada p-5">Nenhum artigo com esse nome. Limpe a pesquisa ou crie um artigo novo.</p>
      ) : (
        <ul className="mt-2 border-t border-linha">
          {produtos.map((p) => <LinhaArtigo key={p.id} artigo={p} pronto={pronto} aoEditar={() => setEmEdicao({ artigo: p, novo: false })} />)}
        </ul>
      )}
      {emEdicao && <EditorArtigo key={emEdicao.artigo.id || "novo"} catalogo={catalogo} inicial={emEdicao.artigo} novo={emEdicao.novo} aoFechar={fechar} />}
    </>
  );
}

const semMoeda = (preco: number | null) => (preco === null ? "" : formatarKwanzas(preco).replace(" Kz", ""));

function LinhaArtigo({ artigo, pronto, aoEditar }: { artigo: Produto; pronto: boolean; aoEditar: () => void }) {
  const id = useId();
  const [texto, setTexto] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const campo = useRef<HTMLInputElement>(null);

  const guardar = () => {
    if (texto === null) return;
    const lido = lerKwanzas(texto);
    if (!lido.ok) { setErro(lido.erro); return; }
    setErro(null);
    setTexto(null);
    if (lido.valor === artigo.preco) return;
    mudarCatalogo((c) => guardarArtigo(c, { ...artigo, preco: lido.valor, precoPublicadoEm: null }), `${artigo.nome}: ${lido.valor === null ? "preço sob consulta" : textoPreco(lido.valor)}`);
  };

  return (
    <li className="grid grid-cols-[4.5rem_1fr_auto] items-center gap-x-3 gap-y-2 border-b border-linha py-3 md:grid-cols-[4.5rem_1fr_14rem_auto] md:gap-x-5">
      <div className="cantos-suaves size-18 overflow-hidden rounded-peca bg-bancada"><ImagemPeca nome={artigo.imagens[0]} tamanhos="72px" className="size-full" /></div>
      <div className="min-w-0">
        <h2 className="leading-tight font-bold wrap-anywhere"><Link href={ligacaoPeca(artigo)} className="hover:underline">{artigo.nome}</Link></h2>
        <p className="algarismos mt-0.5 text-[0.9375rem] text-tinta-2">{artigo.referencia}</p>
      </div>
      <button type="button" onClick={aoEditar} disabled={!pronto} aria-label={`Editar ${artigo.nome}`} className="botao min-h-11 px-3 hover:bg-bancada md:order-last"><Icone nome="editar" className="size-5.5" /><span className="hidden lg:inline">Editar</span></button>
      <div className="col-span-3 md:col-span-1">
        <div className="relative">
          <label htmlFor={`${id}-preco`} className="sr-only">Preço de {artigo.nome}, em kwanzas</label>
          <input
            ref={campo} id={`${id}-preco`} className="campo algarismos min-h-12 pr-11 text-right font-semibold" inputMode="decimal" enterKeyHint="done" autoComplete="off" placeholder="Sob consulta" disabled={!pronto}
            value={texto ?? semMoeda(artigo.preco)} aria-invalid={Boolean(erro)} aria-describedby={erro ? `${id}-erro` : undefined}
            onChange={(e) => { setTexto(e.target.value); setErro(null); }} onBlur={guardar}
            onKeyDown={(e) => {
              if (e.key === "Escape") { setTexto(null); setErro(null); }
              if (e.key !== "Enter") return;
              e.preventDefault();
              guardar();
              // No telemóvel, sair do campo recolhe o teclado. Num computador, o foco fica onde estava.
              if (matchMedia("(pointer: coarse)").matches) campo.current?.blur();
            }}
          />
          <span aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-tinta-2">Kz</span>
        </div>
        {erro && <p id={`${id}-erro`} role="alert" className="mt-1 text-[0.9375rem] font-semibold text-vermelho-2">{erro}</p>}
      </div>
    </li>
  );
}
