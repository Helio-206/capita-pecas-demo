import * as z from "zod/mini";
import { formatarKwanzas } from "./preco";
import { viaturaCompleta, type Viatura } from "./viatura";

export const QUANTIDADE_MAXIMA = 99;
/** Uma mensagem maior do que isto já não abre no WhatsApp. */
export const LINHAS_MAXIMAS = 60;

const curto = (maximo: number) => z.string().check(z.maxLength(maximo));
const quantidade = z.int().check(z.minimum(1), z.maximum(QUANTIDADE_MAXIMA));
const esquemaLinha = z.discriminatedUnion("tipo", [
  z.object({ tipo: z.literal("produto"), chave: z.string(), produtoId: z.string(), quantidade }),
  z.object({ tipo: z.literal("livre"), chave: z.string(), descricao: curto(160), referencia: curto(60), quantidade }),
]);
export const esquemaEncomenda = z.object({
  linhas: z.array(esquemaLinha).check(z.maxLength(LINHAS_MAXIMAS)),
  entrega: z.object({ modo: z.enum(["", "loja", "domicilio"]), zona: curto(120) }),
  nome: curto(60),
  notas: curto(400),
  codigo: curto(20),
});
export type Linha = z.infer<typeof esquemaLinha>;
export type Encomenda = z.infer<typeof esquemaEncomenda>;
export type LinhaRemovida = { linha: Linha; posicao: number };

export const encomendaVazia: Encomenda = { linhas: [], entrega: { modo: "", zona: "" }, nome: "", notas: "", codigo: "" };

const limitar = (n: number) => (Number.isFinite(n) ? Math.min(QUANTIDADE_MAXIMA, Math.max(1, Math.floor(n))) : 1);

export function adicionarProduto(e: Encomenda, produtoId: string, unidades = 1): Encomenda {
  const chave = `produto:${produtoId}`;
  const existente = e.linhas.find((l) => l.chave === chave);
  if (existente) return alterarQuantidade(e, chave, existente.quantidade + unidades);
  return { ...e, linhas: [...e.linhas, { tipo: "produto", chave, produtoId, quantidade: limitar(unidades) }] };
}

/** Já não cabe outra linha. Mais unidades de um artigo que lá está cabem sempre. */
export const semLugar = (e: Encomenda, produtoId?: string): boolean => e.linhas.length >= LINHAS_MAXIMAS && !e.linhas.some((l) => l.chave === `produto:${produtoId}`);

/** Uma peça que não está no catálogo: o cliente descreve-a e, se puder, dá a referência gravada. */
export function adicionarLivre(e: Encomenda, peca: { descricao: string; referencia: string }): Encomenda {
  const usados = e.linhas.filter((l) => l.tipo === "livre").map((l) => Number(l.chave.split(":")[1]));
  const chave = `livre:${Math.max(0, ...usados) + 1}`;
  return { ...e, linhas: [...e.linhas, { tipo: "livre", chave, descricao: peca.descricao.trim(), referencia: peca.referencia.trim(), quantidade: 1 }] };
}

export function alterarQuantidade(e: Encomenda, chave: string, nova: number): Encomenda {
  return { ...e, linhas: e.linhas.map((l) => (l.chave === chave ? { ...l, quantidade: limitar(nova) } : l)) };
}

export function remover(e: Encomenda, chave: string): { encomenda: Encomenda; removida: LinhaRemovida | null } {
  const posicao = e.linhas.findIndex((l) => l.chave === chave);
  if (posicao < 0) return { encomenda: e, removida: null };
  return { encomenda: { ...e, linhas: e.linhas.filter((l) => l.chave !== chave) }, removida: { linha: e.linhas[posicao]!, posicao } };
}

export function repor(e: Encomenda, { linha, posicao }: LinhaRemovida): Encomenda {
  return e.linhas.some((l) => l.chave === linha.chave) ? e : { ...e, linhas: [...e.linhas.slice(0, posicao), linha, ...e.linhas.slice(posicao)] };
}

export function totalArtigos(e: Encomenda): number {
  return e.linhas.reduce((soma, l) => soma + l.quantidade, 0);
}

export type Soma = { valor: number; semPreco: number };

/** Soma só os preços que existem e diz quantos artigos faltam orçamentar. Sem nenhum preço, não há soma. */
export function somaConhecida(e: Encomenda, produtos: { id: string; preco: number | null }[]): Soma | null {
  let valor = 0;
  let semPreco = 0;
  for (const l of e.linhas) {
    const preco = l.tipo === "produto" ? produtos.find((p) => p.id === l.produtoId)?.preco : null;
    if (preco) valor += preco * l.quantidade;
    else semPreco += l.quantidade;
  }
  return valor > 0 ? { valor, semPreco } : null;
}

export function textoSoma({ valor, semPreco }: Soma): string {
  return `${formatarKwanzas(valor)}${semPreco ? `, mais ${semPreco} ${semPreco === 1 ? "artigo" : "artigos"} por orçamentar` : ""}`;
}

export type Falta = "artigos" | "viatura" | "entrega" | "nome";

/** Os três dados que poupam perguntas ao vendedor. Cada um fecha um dente da engrenagem. */
export function completude(e: Encomenda, viatura: Viatura): { dentes: number; falta: Falta[] } {
  if (!e.linhas.length) return { dentes: 0, falta: ["artigos"] };
  const falta: Falta[] = [];
  if (!viaturaCompleta(viatura)) falta.push("viatura");
  if (e.entrega.modo !== "loja" && !(e.entrega.modo === "domicilio" && e.entrega.zona.trim())) falta.push("entrega");
  if (!e.nome.trim()) falta.push("nome");
  return { dentes: 3 - falta.length, falta };
}

const LETRAS = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

/** Código curto, sem letras que se confundam ao telefone (0/O, 1/I). */
export function codigoPedido(agora: Date, acaso: () => number = Math.random): string {
  const luanda = new Date(agora.getTime() + 60 * 60 * 1000).toISOString();
  const data = luanda.slice(8, 10) + luanda.slice(5, 7) + luanda.slice(2, 4);
  return `CP-${data}-${Array.from({ length: 4 }, () => LETRAS[Math.floor(acaso() * LETRAS.length)]).join("")}`;
}
