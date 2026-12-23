"use client";

import { useId, useState } from "react";
import { adicionarPecaLivre } from "@/estado/accoes";
import { primeiraLigacao, useFocoNaTroca } from "../foco";
import { JaPedida, useJaPedida } from "./PedirPorPalavras";

/** Não haver no catálogo não quer dizer que a loja não tenha: a procura vira um pedido ao vendedor. */
export function SemResultados({ termos, categoria, aoLimpar }: { termos: string; categoria?: string; aoLimpar: () => void }) {
  const id = useId();
  const [descricao, setDescricao] = useState(termos);
  const pedida = useJaPedida(descricao);
  const foco = useFocoNaTroca(pedida, primeiraLigacao);
  return (
    <div className="cantos-suaves max-w-xl rounded-painel bg-branco p-5 sm:p-8">
      <h2 className="titulo text-[1.75rem] wrap-anywhere">{termos ? `Não há “${termos}” no catálogo` : "Não há artigos aqui"}</h2>
      <p className="mt-2">{termos && categoria ? `A procura está limitada a ${categoria}. ` : ""}Pode pedir a peça na mesma: o vendedor procura por si.</p>
      <div {...foco} className="mt-5">
        {pedida && descricao.trim() ? <JaPedida descricao={descricao} /> : (
          <form onSubmit={(e) => { e.preventDefault(); if (descricao.trim().length >= 2) adicionarPecaLivre({ descricao, referencia: "" }); }}>
            <label htmlFor={`${id}-peca`} className="mb-1.5 block font-semibold">Que peça é?</label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input id={`${id}-peca`} className="campo" required minLength={2} maxLength={160} value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder="Por exemplo, espelho do lado esquerdo" />
              <button type="submit" className="botao botao-vermelho shrink-0">Juntar à encomenda</button>
            </div>
          </form>
        )}
      </div>
      <button type="button" onClick={aoLimpar} className="ligacao mt-4 min-h-11">Ver todo o catálogo</button>
    </div>
  );
}
