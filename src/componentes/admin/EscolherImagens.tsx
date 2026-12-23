"use client";

import { useId, useRef, useState } from "react";
import { Icone } from "../Icone";
import { ImagemPeca, nomesDeImagens } from "../ImagemPeca";
import { reduzirFotografia } from "./ficheiros";

const MAXIMO = 6;

export function EscolherImagens({ escolhidas, aoMudar, erro }: { escolhidas: string[]; aoMudar: (imagens: string[]) => void; erro?: string }) {
  const id = useId();
  const ficheiro = useRef<HTMLInputElement>(null);
  const [estado, setEstado] = useState<"" | "a-reduzir" | "falhou">("");
  const cheia = escolhidas.length >= MAXIMO;

  async function carregar(lista: FileList | null) {
    if (!lista?.length) return;
    setEstado("a-reduzir");
    try {
      const novas = await Promise.all([...lista].slice(0, MAXIMO - escolhidas.length).map(reduzirFotografia));
      aoMudar([...escolhidas, ...novas]);
      setEstado("");
    } catch {
      setEstado("falhou");
    }
  }

  return (
    <fieldset aria-describedby={erro ? `${id}-erro` : undefined}>
      <legend className="mb-1.5 font-semibold">Fotografias</legend>
      <ul className="flex flex-wrap gap-2.5">
        {escolhidas.map((nome, i) => (
          <li key={`${nome.slice(0, 80)}-${i}`} className="relative">
            <div className="cantos-suaves size-24 overflow-hidden rounded-peca bg-bancada"><ImagemPeca nome={nome} alt={`Fotografia ${i + 1}`} tamanhos="96px" className="size-full" /></div>
            <button type="button" aria-label={`Retirar a fotografia ${i + 1}`} onClick={() => aoMudar(escolhidas.filter((_, j) => j !== i))} className="absolute -top-2 -right-2 grid size-9 place-items-center rounded-full bg-tinta text-branco hover:bg-vermelho-2"><Icone nome="fechar" className="size-4.5" /></button>
            {i === 0 ? <span className="mt-1 block text-center text-[0.8125rem] font-semibold">Principal</span> : <button type="button" onClick={() => aoMudar([nome, ...escolhidas.filter((_, j) => j !== i)])} className="ligacao mt-1 block w-full py-1 text-center text-[0.8125rem]">Pôr principal</button>}
          </li>
        ))}
        {!cheia && (
          <li>
            <button type="button" onClick={() => ficheiro.current?.click()} disabled={estado === "a-reduzir"} className="cantos-suaves grid size-24 place-items-center rounded-peca border-2 border-dashed border-[#8a97a8] bg-branco text-center text-[0.875rem] leading-tight font-semibold hover:border-tinta">
              <span><Icone nome="mais" className="mx-auto mb-1" />{estado === "a-reduzir" ? "A preparar…" : "Carregar"}</span>
            </button>
            <input ref={ficheiro} type="file" accept="image/*" multiple hidden data-testid="fotografia" onChange={(e) => { void carregar(e.target.files); e.target.value = ""; }} />
          </li>
        )}
      </ul>
      {estado === "falhou" && <p role="alert" className="mt-2 font-semibold text-vermelho-2">Não foi possível abrir essa fotografia. Experimente JPG, PNG ou WebP.</p>}
      {erro && <p id={`${id}-erro`} role="alert" className="mt-2 font-semibold text-vermelho-2">{erro}</p>}
      <details className="mt-3">
        <summary className="ligacao inline-flex min-h-11 items-center">Escolher da biblioteca de imagens</summary>
        <ul className="mt-2 grid max-h-72 grid-cols-4 gap-2 overflow-y-auto overscroll-contain rounded-peca bg-bancada p-2 sm:grid-cols-6">
          {nomesDeImagens.map((nome) => {
            const tem = escolhidas.includes(nome);
            return (
              <li key={nome}>
                <button type="button" aria-pressed={tem} aria-label={nome.replaceAll("_", " ").replace("-2", ", outra vista")} disabled={cheia && !tem} onClick={() => aoMudar(tem ? escolhidas.filter((n) => n !== nome) : [...escolhidas, nome])} className="aspect-square w-full overflow-hidden rounded-controlo bg-branco aria-pressed:shadow-[0_0_0_3px_var(--color-vermelho)] disabled:opacity-40">
                  <ImagemPeca nome={nome} tamanhos="96px" className="size-full" />
                </button>
              </li>
            );
          })}
        </ul>
      </details>
    </fieldset>
  );
}
