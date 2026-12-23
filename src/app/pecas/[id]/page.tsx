import type { Metadata } from "next";
import { notFound } from "next/navigation";
import catalogo from "#dados/catalogo.json";
import { FichaPeca } from "@/componentes/peca/FichaPeca";
import type { Produto } from "@/dominio/esquemas";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => catalogo.produtos.map((p) => ({ id: p.id }));
const encontrar = async ({ params }: Props) => { const { id } = await params; return catalogo.produtos.find((p) => p.id === id) as Produto | undefined; };

export async function generateMetadata(props: Props): Promise<Metadata> {
  const p = await encontrar(props);
  return p ? { title: p.nome, description: `${p.resumo} ${p.descricao}`.slice(0, 155) } : {};
}

export default async function PaginaPeca(props: Props) {
  const produto = await encontrar(props);
  if (!produto) notFound();
  return <FichaPeca key={produto.id} id={produto.id} inicial={produto} />;
}
