import type { Metadata } from "next";
import { notFound } from "next/navigation";
import catalogo from "#dados/catalogo.json";
import { CatalogoInteractivo } from "@/componentes/catalogo/CatalogoInteractivo";

type Props = { params: Promise<{ categoria: string }> };
export const dynamicParams = false;
export const dynamic = "force-static";
export const generateStaticParams = () => catalogo.categorias.map((c) => ({ categoria: c.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { categoria } = await params;
  const c = catalogo.categorias.find((x) => x.id === categoria);
  return { title: c?.nome, description: c && `${c.nome}: ${c.resumo}. Artigos de exemplo.` };
}

export default async function PaginaCategoria({ params }: Props) {
  const { categoria } = await params;
  if (!catalogo.categorias.some((c) => c.id === categoria)) notFound();
  return <CatalogoInteractivo />;
}
