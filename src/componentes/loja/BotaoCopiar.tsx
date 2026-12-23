"use client";

import { useState } from "react";
import { mostrarAviso } from "@/estado/avisos";
import { Icone } from "../Icone";

async function copiar(texto: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    // Sem HTTPS, sem permissão ou num navegador antigo: o método de sempre.
    const antes = document.activeElement;
    const area = document.createElement("textarea");
    area.value = texto;
    area.readOnly = true;
    area.style.cssText = "position:fixed;inset:0 auto auto 0;opacity:0;font-size:16px";
    document.body.append(area);
    area.focus({ preventScroll: true });
    area.setSelectionRange(0, texto.length); // No iPhone, select() não chega.
    const conseguiu = document.execCommand("copy");
    area.remove();
    if (antes instanceof HTMLElement) antes.focus({ preventScroll: true });
    return conseguiu;
  }
}

export function BotaoCopiar({ texto, children, aviso, className = "" }: { texto: string; children: string; aviso: string; className?: string }) {
  const [copiado, setCopiado] = useState(false);
  return (
    <button
      type="button"
      className={`botao ${className}`}
      onClick={async () => {
        const conseguiu = await copiar(texto);
        setCopiado(conseguiu);
        mostrarAviso(conseguiu ? aviso : "Não foi possível copiar. Seleccione o texto e copie à mão.");
        if (conseguiu) setTimeout(() => setCopiado(false), 2400);
      }}
    >
      <Icone nome={copiado ? "certo" : "copiar"} className="size-5" />
      {copiado ? "Copiado" : children}
    </button>
  );
}
