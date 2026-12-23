"use client";

import { useEffect, useRef, useState } from "react";
import { Icone } from "../Icone";
import { CampoPesquisa } from "./CampoPesquisa";

const EVENTO = "capita:procurar";
export const abrirPesquisa = () => window.dispatchEvent(new Event(EVENTO));

/** Pesquisa a partir de qualquer página, pela lupa ou com a tecla "/". */
export function DialogoPesquisa() {
  const dialogo = useRef<HTMLDialogElement>(null);
  const [vez, setVez] = useState(0);

  useEffect(() => {
    const abrir = () => { setVez((v) => v + 1); dialogo.current?.showModal(); };
    const tecla = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement;
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || alvo.closest("input, textarea, select, [contenteditable], dialog")) return;
      e.preventDefault();
      abrir();
    };
    window.addEventListener(EVENTO, abrir);
    window.addEventListener("keydown", tecla);
    return () => { window.removeEventListener(EVENTO, abrir); window.removeEventListener("keydown", tecla); };
  }, []);

  const fechar = () => dialogo.current?.close();
  return (
    <dialog ref={dialogo} aria-label="Procurar peça" onClick={(e) => { if (e.target === e.currentTarget) fechar(); }} className="dialogo-topo w-full max-w-none bg-transparent p-0">
      <div className="margens bg-papel pt-3 pb-6">
        <div className="mx-auto flex max-w-2xl items-start gap-2">
          <div className="flex-1">{vez > 0 && <CampoPesquisa key={vez} aoSair={fechar} focarAoAbrir />}</div>
          <button type="button" onClick={fechar} aria-label="Fechar pesquisa" className="grid size-14 place-items-center rounded-controlo hover:bg-bancada">
            <Icone nome="fechar" />
          </button>
        </div>
      </div>
    </dialog>
  );
}
