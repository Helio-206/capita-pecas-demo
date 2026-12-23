"use client";

import { useId, useRef, useState } from "react";
import { adicionarPecaLivre } from "@/estado/accoes";
import { Campo } from "../Campo";
import { Icone } from "../Icone";

export function PecaForaDoCatalogo() {
  const id = useId();
  const primeiro = useRef<HTMLInputElement>(null);
  const [aberta, setAberta] = useState(false);
  const [descricao, setDescricao] = useState("");
  const [referencia, setReferencia] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  return (
    <div className="mt-2">
      <button type="button" aria-expanded={aberta} aria-controls={`${id}-livre`} onClick={() => { setAberta((v) => !v); if (!aberta) requestAnimationFrame(() => primeiro.current?.focus({ preventScroll: true })); }} className="ligacao inline-flex min-h-11 items-center gap-2">
        <Icone nome={aberta ? "menos" : "mais"} className="size-5" />
        Juntar uma peça que não está no catálogo
      </button>
      <div id={`${id}-livre`} className="abre" data-aberto={aberta} inert={!aberta}>
        <div>
          <form noValidate className="cantos-suaves mt-2 mb-1 grid grid-cols-1 gap-4 rounded-peca bg-branco p-4 sm:grid-cols-2" onSubmit={(e) => {
            e.preventDefault();
            if (descricao.trim().length < 2) { setErro("Escreva que peça é, por exemplo “espelho esquerdo”."); primeiro.current?.focus(); return; }
            adicionarPecaLivre({ descricao, referencia });
            setDescricao(""); setReferencia(""); setErro(null); setAberta(false);
          }}>
            <Campo id={`${id}-descricao`} etiqueta="Que peça é?" erro={erro}>
              <input ref={primeiro} id={`${id}-descricao`} className="campo" maxLength={160} autoComplete="off" aria-invalid={Boolean(erro)} aria-describedby={erro ? `${id}-descricao-erro` : undefined} value={descricao} onChange={(e) => { setDescricao(e.target.value); setErro(null); }} />
            </Campo>
            <Campo id={`${id}-referencia`} etiqueta="Referência gravada na peça" opcional>
              <input id={`${id}-referencia`} className="campo algarismos" maxLength={60} autoComplete="off" autoCapitalize="characters" value={referencia} onChange={(e) => setReferencia(e.target.value)} />
            </Campo>
            <button type="submit" className="botao botao-vermelho sm:col-span-2 sm:justify-self-start">Juntar à encomenda</button>
          </form>
        </div>
      </div>
    </div>
  );
}
