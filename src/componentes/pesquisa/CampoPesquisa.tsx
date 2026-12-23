"use client";

import { useRouter } from "next/navigation";
import { useDeferredValue, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import viaturas from "#dados/viaturas.json";
import { ficheiro } from "@/caminho";
import { escreverFiltros, filtrosVazios, procurar } from "@/dominio/catalogo";
import { textoPreco } from "@/dominio/preco";
import { interpretarPesquisa, nomeViatura } from "@/dominio/viatura";
import { useCatalogo } from "@/estado/loja";
import { ligacaoPeca } from "../catalogo/ligacao";
import { Icone } from "../Icone";
import { ImagemPeca } from "../ImagemPeca";

const MAXIMO = 5;

/** Pesquisa com sugestões. Percebe "pastilhas hilux 2015": procura a peça e guarda a viatura para o pedido. */
export function CampoPesquisa({ aoSair, focarAoAbrir = false, etiqueta = "Que peça procura?", className = "" }: { aoSair?: () => void; focarAoAbrir?: boolean; etiqueta?: string; className?: string }) {
  const id = useId();
  const router = useRouter();
  const catalogo = useCatalogo();
  const campo = useRef<HTMLInputElement>(null);
  const [texto, setTexto] = useState("");
  const [aberto, setAberto] = useState(false);
  const [escolhida, setEscolhida] = useState(-1);
  const adiado = useDeferredValue(texto);

  const lida = useMemo(() => interpretarPesquisa(adiado, viaturas.marcas), [adiado]);
  const resultado = useMemo(() => (lida.termos.trim().length < 2 ? null : procurar(catalogo, { ...filtrosVazios, q: lida.termos })), [catalogo, lida]);
  const sugestoes = resultado?.produtos.slice(0, MAXIMO) ?? [];
  const mostrar = aberto && texto.trim().length >= 2;

  const irPara = (destino: string) => {
    setAberto(false);
    campo.current?.blur();
    aoSair?.();
    router.push(destino);
  };
  const todos = () => {
    const procura = escreverFiltros({ ...filtrosVazios, q: texto.trim() });
    irPara(`/catalogo/${procura ? `?${procura}` : ""}`);
  };
  const submeter = (e: FormEvent) => {
    e.preventDefault();
    const peca = sugestoes[escolhida];
    if (peca && mostrar) irPara(ligacaoPeca(peca));
    else todos();
  };
  const teclas = (e: KeyboardEvent) => {
    if (e.key === "Escape" && mostrar) { e.preventDefault(); e.stopPropagation(); setAberto(false); setEscolhida(-1); return; }
    if (!mostrar || !sugestoes.length || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
    e.preventDefault();
    const passo = e.key === "ArrowDown" ? 1 : -1;
    setEscolhida((i) => ((i + 1 + passo + sugestoes.length + 1) % (sugestoes.length + 1)) - 1);
  };

  return (
    <form role="search" action={ficheiro("/catalogo/")} onSubmit={submeter} className={`relative ${className}`} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setAberto(false); }}>
      <label htmlFor={`${id}-campo`} className="sr-only">{etiqueta}</label>
      <div className="flex rounded-controlo bg-branco shadow-[0_0_0_2px_var(--color-tinta),0_10px_28px_-14px_rgb(15_34_61/0.6)] focus-within:shadow-[0_0_0_3px_var(--color-tinta),0_10px_28px_-14px_rgb(15_34_61/0.6)]">
        <input
          ref={campo}
          id={`${id}-campo`}
          type="search"
          name="q"
          role="combobox"
          aria-expanded={mostrar && sugestoes.length > 0}
          aria-controls={`${id}-lista`}
          aria-autocomplete="list"
          aria-activedescendant={mostrar && escolhida >= 0 ? `${id}-${escolhida}` : undefined}
          autoComplete="off"
          enterKeyHint="search"
          maxLength={80}
          placeholder={etiqueta}
          autoFocus={focarAoAbrir}
          value={texto}
          onChange={(e) => { setTexto(e.target.value); setAberto(true); setEscolhida(-1); }}
          onFocus={() => setAberto(true)}
          onKeyDown={teclas}
          className="h-14 min-w-0 flex-1 rounded-controlo bg-transparent pl-4 text-[1.125rem] font-medium outline-none placeholder:text-tinta-2 [&::-webkit-search-cancel-button]:hidden"
        />
        <button type="submit" aria-label="Procurar" className="m-1 grid w-13 place-items-center rounded-[0.5rem] bg-vermelho text-branco transition-colors hover:bg-vermelho-2">
          <Icone nome="procurar" />
        </button>
      </div>

      {mostrar && (
        <div className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-30 overflow-hidden rounded-peca bg-branco shadow-[0_0_0_1px_var(--color-linha),0_24px_48px_-16px_rgb(15_34_61/0.45)]">
          {lida.viatura && (
            <p className="flex items-center gap-2 bg-bancada px-4 py-2.5 text-[0.9375rem]">
              <Icone nome="viatura" className="size-5" />
              <span>Para <strong className="font-bold">{nomeViatura(lida.viatura)}</strong></span>
            </p>
          )}
          <ul id={`${id}-lista`} role="listbox" aria-label="Sugestões">
            {sugestoes.map((p, i) => (
              // O teclado usa as setas e Enter no campo; aqui só chega o toque ou o rato.
              <li
                key={p.id}
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === escolhida}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => irPara(ligacaoPeca(p))}
                onPointerEnter={() => setEscolhida(i)}
                className={`flex cursor-pointer items-center gap-3 px-3 py-1.5 ${i === escolhida ? "bg-bancada" : ""}`}
              >
                <ImagemPeca nome={p.imagens[0]!} tamanhos="56px" className="size-14" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate leading-tight font-semibold">{p.nome}</span>
                  <span className="algarismos block truncate text-[0.875rem] text-tinta-2">{textoPreco(p.preco)}</span>
                </span>
                <Icone nome="direita" className="size-5 text-tinta-2" />
              </li>
            ))}
          </ul>
          <button type="submit" onPointerDown={(e) => e.preventDefault()} className="flex w-full items-center justify-between gap-3 border-t border-linha px-4 py-3.5 text-left font-semibold hover:bg-bancada">
            {resultado === null ? "Ver o catálogo" : resultado.produtos.length ? `Ver ${resultado.produtos.length === 1 ? "o resultado" : `os ${resultado.produtos.length} resultados`}` : "Não encontrámos. Ver o que fazer"}
            <Icone nome="direita" className="size-5" />
          </button>
        </div>
      )}
    </form>
  );
}
