"use client";

import { fecharAviso, largarAviso, segurarAviso, useAnuncio, useAviso } from "@/estado/avisos";
import { useFocoNaTroca } from "./foco";
import { Icone } from "./Icone";

export function Avisos() {
  const aviso = useAviso();
  const anuncio = useAnuncio();
  const { ref, onFocus, onBlur } = useFocoNaTroca(aviso?.id, () => document.getElementById("conteudo"));
  return (
    <>
      <div aria-live="polite" data-anuncio className="sr-only">{anuncio && <span key={anuncio.id}>{anuncio.texto}</span>}</div>
      <div ref={ref} role="status" aria-live="polite" onFocus={() => { onFocus(); segurarAviso(); }} onBlur={() => { onBlur(); largarAviso(); }} onPointerEnter={segurarAviso} onPointerLeave={largarAviso} className="avisos pointer-events-none fixed inset-x-0 z-50 flex justify-center px-4">
        {aviso && (
          <div key={aviso.id} className="aviso em-escuro pointer-events-auto flex w-full max-w-md items-center gap-2 rounded-controlo bg-tinta py-2 pr-2 pl-4 text-branco shadow-[0_12px_32px_-8px_rgb(15_34_61/0.55)]">
            <p className="min-w-0 flex-1 py-1.5 leading-snug font-medium wrap-anywhere">{aviso.texto}</p>
            {aviso.accao && (
              <button type="button" onClick={aviso.accao.fazer} className="botao min-h-11 bg-branco px-4 text-tinta">{aviso.accao.texto}</button>
            )}
            <button type="button" onClick={fecharAviso} aria-label="Fechar aviso" className="grid size-11 shrink-0 place-items-center rounded-controlo hover:bg-branco/15">
              <Icone nome="fechar" className="size-5" />
            </button>
          </div>
        )}
      </div>
    </>
  );
}
