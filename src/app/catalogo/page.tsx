import type { Metadata } from "next";
import { CatalogoInteractivo } from "@/componentes/catalogo/CatalogoInteractivo";

export const metadata: Metadata = { title: "Catálogo", description: "Motores, peças e acessórios de exemplo, com pesquisa por nome, referência e tipo de peça." };

/** O HTML já traz o catálogo inteiro. Os filtros do endereço entram por cima dele, sem o refazer. */
export const dynamic = "force-static";

export default function PaginaCatalogo() {
  return <CatalogoInteractivo />;
}
