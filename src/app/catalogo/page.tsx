import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogoInteractivo } from "@/componentes/catalogo/CatalogoInteractivo";
import { VistaCatalogo } from "@/componentes/catalogo/VistaCatalogo";
import { filtrosVazios } from "@/dominio/catalogo";

export const metadata: Metadata = { title: "Catálogo", description: "Motores, peças e acessórios de exemplo, com pesquisa por nome, referência e tipo de peça." };

export default function PaginaCatalogo() {
  // O HTML já traz o catálogo inteiro; os filtros do endereço entram assim que a página corre.
  return (
    <Suspense fallback={<VistaCatalogo filtros={filtrosVazios} />}>
      <CatalogoInteractivo />
    </Suspense>
  );
}
