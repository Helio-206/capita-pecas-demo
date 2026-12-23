"use client";

import { useEffect } from "react";

type Cedo = { campos: Record<string, string>; botao: HTMLButtonElement | null; parar: () => void };
declare global { interface Window { cedo?: Cedo | null } }

/** Quando o site fica pronto, repete o que foi apontado. Tem de ser o último da página, para os outros já estarem à escuta. */
export function AntesDeCarregar() {
  useEffect(() => {
    const cedo = window.cedo;
    if (!cedo) return;
    cedo.parar();
    for (const [id, valor] of Object.entries(cedo.campos)) {
      const campo = document.getElementById(id);
      if (campo instanceof HTMLSelectElement) {
        campo.value = valor;
        campo.dispatchEvent(new Event("change", { bubbles: true }));
      } else if (campo instanceof HTMLInputElement || campo instanceof HTMLTextAreaElement) {
        // O React só repara num valor que muda por fora do que ele próprio escreveu.
        campo.value = "";
        Object.getOwnPropertyDescriptor(Object.getPrototypeOf(campo), "value")?.set?.call(campo, valor);
        campo.dispatchEvent(new Event("input", { bubbles: true }));
      }
    }
    if (cedo.botao?.isConnected) cedo.botao.click();
  }, []);
  return null;
}
