import type { Metadata } from "next";
import { Suspense } from "react";
import { PecaRascunho } from "@/componentes/peca/PecaRascunho";

export const metadata: Metadata = { title: "Artigo em rascunho" };

export default function PaginaRascunho() {
  return <Suspense fallback={<div className="margens py-16" role="status">A abrir o artigo…</div>}><PecaRascunho /></Suspense>;
}
