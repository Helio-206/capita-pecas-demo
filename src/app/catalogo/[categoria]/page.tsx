import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import catalogo from "#dados/catalogo.json";
import { CatalogoInteractivo } from "@/componentes/catalogo/CatalogoInteractivo";
import { VistaCatalogo } from "@/componentes/catalogo/VistaCatalogo";
import { filtrosVazios } from "@/dominio/catalogo";

type Props = { params: Promise<{ categoria: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => catalogo.categorias.map((c) => ({ categoria: c.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { categoria } = await params;
  const c = catalogo.categorias.find((x) => x.id === categoria);
  return { title: c?.nome, description: c && `${c.nome}: ${c.resumo}. Artigos de exemplo.` };
}

export default async function PaginaCategoria({ params }: Props) {
  const { categoria } = await params;
  if (!catalogo.categorias.some((c) => c.id === categoria)) notFound();
  return (
    <Suspense fallback={<VistaCatalogo filtros={{ ...filtrosVazios, categoria }} />}>
      <CatalogoInteractivo />
    </Suspense>
  );
}
