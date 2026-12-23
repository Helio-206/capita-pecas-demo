"use client";

import { useSearchParams } from "next/navigation";
import { useNoNavegador } from "@/estado/loja";
import { FichaPeca } from "./FichaPeca";

/** Artigos criados na administração: só existem neste navegador, por isso não têm página pré-feita. */
export function PecaRascunho() {
  const id = useSearchParams().get("id") ?? "";
  const pronto = useNoNavegador();
  if (!pronto) return <div className="margens py-16" role="status">A abrir o artigo…</div>;
  return <FichaPeca key={id} id={id} />;
}
