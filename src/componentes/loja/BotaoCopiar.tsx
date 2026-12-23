"use client";

import { useState } from "react";
import { mostrarAviso } from "@/estado/avisos";
import { Icone } from "../Icone";

async function copiar(texto: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    // Navegadores antigos ou sem permissão: o método de sempre.
    const area = document.createElement("textarea");
    area.value = texto;
    area.setAttribute("readonly", "");
    area.style.cssText = "position:fixed;opacity:0";
    document.body.append(area);
    area.select();
    const conseguiu = document.execCommand("copy");
    area.remove();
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
