"use client";

import Link from "next/link";
import { adicionarPecaLivre } from "@/estado/accoes";
import { useEncomenda } from "@/estado/loja";
import { primeiraLigacao, ultimoBotao, useFocoNaTroca } from "../foco";
import { Icone } from "../Icone";

/** Uma peça descrita pelo cliente já está na encomenda? Se a retirar, volta a poder juntá-la. */
export const useJaPedida = (descricao: string) => useEncomenda().linhas.some((l) => l.tipo === "livre" && l.descricao === descricao.trim());

export function JaPedida({ descricao }: { descricao: string }) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3" role="status">
      <p className="flex min-w-0 items-center gap-2 font-semibold wrap-anywhere"><Icone nome="certo" className="text-verde" /> “{descricao.trim()}” já está na encomenda</p>
      <Link href="/encomenda/" className="botao botao-vermelho min-h-12">Ver encomenda</Link>
    </div>
  );
}

/** Os resultados podem não ser o que o cliente quer. As palavras dele seguem para o vendedor, sem sair da pesquisa. */
export function PedirPorPalavras({ termos, certo }: { termos: string; /** Os resultados têm mesmo as palavras escritas. */ certo: boolean }) {
  const pedida = useJaPedida(termos);
  const foco = useFocoNaTroca(pedida, (sitio) => primeiraLigacao(sitio) ?? ultimoBotao(sitio));
  return (
    <div {...foco} className="cantos-suaves mt-10 rounded-peca bg-branco p-4 sm:p-5">
      {pedida ? <JaPedida descricao={termos} /> : (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="min-w-56 flex-1">
            <h2 className="text-[1.125rem] leading-snug font-bold wrap-anywhere">{certo ? "Não é o que procura?" : `Procura “${termos}”?`}</h2>
            <p className="mt-0.5 text-tinta-2">{certo ? "Junte pelo nome que escreveu e o vendedor procura por si." : "O vendedor confirma os pormenores. Junte com estas palavras e ele procura por si."}</p>
          </div>
          <button type="button" className="botao botao-tinta max-w-full wrap-anywhere" onClick={() => adicionarPecaLivre({ descricao: termos, referencia: "" })}>{certo ? `Juntar “${termos}”` : "Juntar à encomenda"}</button>
        </div>
      )}
    </div>
  );
}
