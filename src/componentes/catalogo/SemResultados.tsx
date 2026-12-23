"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { adicionarPecaLivre } from "@/estado/accoes";
import { Icone } from "../Icone";

/** Não haver no catálogo não quer dizer que a loja não tenha: a procura vira um pedido ao vendedor. */
export function SemResultados({ termos, categoria, aoLimpar }: { termos: string; categoria?: string; aoLimpar?: () => void }) {
  const id = useId();
  const [descricao, setDescricao] = useState<string | null>(null);
  const [junta, setJunta] = useState(false);
  const texto = descricao ?? termos;
  return (
    <div className="cantos-suaves max-w-xl rounded-painel bg-branco p-5 sm:p-8">
      <h2 className="titulo text-[1.75rem]">{termos ? `Não há “${termos}” no catálogo` : "Não há artigos aqui"}</h2>
      <p className="mt-2">{termos && categoria ? `A procura está limitada a ${categoria}. ` : ""}Pode pedir a peça na mesma: o vendedor procura por si.</p>
      {junta ? (
        <div className="mt-5 flex flex-wrap items-center gap-3" role="status">
          <p className="flex items-center gap-2 font-semibold"><Icone nome="certo" className="text-verde" /> Junta à encomenda</p>
          <Link href="/encomenda/" className="botao botao-vermelho">Ver encomenda</Link>
        </div>
      ) : (
        <form className="mt-5" onSubmit={(e) => { e.preventDefault(); if (texto.trim().length < 2) return; adicionarPecaLivre({ descricao: texto, referencia: "" }); setJunta(true); }}>
          <label htmlFor={`${id}-peca`} className="mb-1.5 block font-semibold">Que peça é?</label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input id={`${id}-peca`} className="campo" required minLength={2} maxLength={160} value={texto} onChange={(e) => setDescricao(e.target.value)} placeholder="Por exemplo, espelho do lado esquerdo" />
            <button type="submit" className="botao botao-vermelho shrink-0">Juntar à encomenda</button>
          </div>
        </form>
      )}
      {aoLimpar && <button type="button" onClick={aoLimpar} className="ligacao mt-4 min-h-11">Ver todo o catálogo</button>}
    </div>
  );
}
