import catalogo from "#dados/catalogo.json";
import type { Produto } from "@/dominio/esquemas";

const publicados = new Set(catalogo.produtos.map((p) => p.id));

/** Os artigos criados na administração ainda não têm página própria: abrem na página de rascunho. */
export const ligacaoPeca = ({ id }: Pick<Produto, "id">) => (publicados.has(id) ? `/pecas/${id}/` : `/pecas/rascunho/?id=${encodeURIComponent(id)}`);
