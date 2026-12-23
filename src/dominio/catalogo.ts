import type { Catalogo, Categoria, Produto } from "./esquemas";
import { distancia, normalizar, palavras } from "./texto";

export type Ordem = "relevancia" | "nome" | "nome-desc" | "preco" | "preco-desc";
export type Filtros = { q: string; categoria: string; tipo: string; ordem: Ordem };
/** `aproximado`: há um erro de escrita. `parcial`: a peça existe, mas o catálogo não tem algum pormenor pedido ("dianteiro", "70ah"). */
export type Resultado = { produtos: Produto[]; aproximado: boolean; parcial: boolean };

export const filtrosVazios: Filtros = { q: "", categoria: "", tipo: "", ordem: "relevancia" };

const ORDENS: { id: Ordem; nome: string }[] = [
  { id: "relevancia", nome: "Mais relevantes" },
  { id: "nome", nome: "Nome, de A a Z" },
  { id: "nome-desc", nome: "Nome, de Z a A" },
  { id: "preco", nome: "Preço mais baixo" },
  { id: "preco-desc", nome: "Preço mais alto" },
];

/** Ordenar por preço só faz sentido com pelo menos dois preços confirmados. */
export function ordensDisponiveis(produtos: Produto[]) {
  const comPreco = produtos.filter((p) => p.preco !== null).length;
  return ORDENS.filter((o) => comPreco >= 2 || !o.id.startsWith("preco"));
}

/** Forma comum de singular e plural: pastilhas/pastilha, travões/travão, motores/motor. */
function raiz(palavra: string): string {
  if (palavra.length < 4 || /\d/.test(palavra)) return palavra;
  return palavra.replace(/(oes|aes)$/, "ao").replace(/res$/, "r").replace(/s$/, "");
}

/** O que as pessoas acrescentam ao nome da peça. O vendedor confirma na conversa, por isso não a esconde. */
const PORMENORES = new Set(
  `dianteiro dianteira traseiro traseira frente frontal tras esquerdo esquerda direito direita lado cima baixo superior inferior interior exterior
  novo nova usado usada original genuino barato barata bom boa jogo kit par conjunto completo completa automatico manual
  ola dia tarde noite quero queria preciso procuro gostava saber ver tem ter ha qual quanto custa preco valor orcamento urgente favor meu minha carro viatura`
    .split(/\s+/).map(raiz),
);
const essencial = (palavra: string) => !/\d/.test(palavra) && !PORMENORES.has(raiz(palavra));

type Ficha = { referencia: string; nome: string[]; outros: string[]; familia: string[]; texto: string[] };

function fichar(p: Produto, categorias: Categoria[]): Ficha {
  const categoria = categorias.find((c) => c.id === p.categoria);
  const raizes = (t: string) => palavras(t).map(raiz);
  return {
    referencia: normalizar(p.referencia),
    nome: raizes(p.nome),
    outros: raizes(p.sinonimos.join(" ")),
    familia: raizes(`${categoria?.nome ?? ""} ${categoria?.tipos.find((t) => t.id === p.tipo)?.nome ?? ""}`),
    texto: raizes(`${p.resumo} ${p.descricao}`),
  };
}

function pontos(termo: string, f: Ficha): number {
  if (termo.length >= 3 && f.referencia.includes(termo)) return 100;
  const r = raiz(termo);
  const comeca = (lista: string[]) => lista.some((p) => p.startsWith(r));
  if (f.nome[0]?.startsWith(r)) return 60;
  if (comeca(f.nome)) return 50;
  if (comeca(f.outros)) return 40;
  if (comeca(f.familia)) return 25;
  return r.length >= 4 && comeca(f.texto) ? 8 : 0;
}

function pontosParecidos(termo: string, f: Ficha): number {
  const r = raiz(termo);
  if (r.length < 5) return 0; // Numa palavra curta, uma letra trocada já é outra peça: cabo e cubo.
  const folga = r.length >= 8 ? 2 : 1;
  const perto = (lista: string[]) => lista.some((p) => Math.abs(p.length - r.length) <= folga && distancia(p, r) <= folga);
  return perto(f.nome) ? 30 : perto(f.outros) ? 20 : perto(f.familia) ? 10 : 0;
}

export function procurar({ categorias, produtos }: Pick<Catalogo, "categorias" | "produtos">, filtros: Filtros): Resultado {
  const universo = produtos.filter((p) => (!filtros.categoria || p.categoria === filtros.categoria) && (!filtros.tipo || p.tipo === filtros.tipo));
  const termos = palavras(filtros.q);
  let encontrados = universo;
  let aproximado = false;
  let parcial = false;

  if (termos.length) {
    const fichas = universo.map((p) => ({ p, f: fichar(p, categorias) }));
    const classificar = (nota: (t: string, f: Ficha) => number) =>
      fichas
        .map(({ p, f }) => ({ p, notas: termos.map((t) => nota(t, f)) }))
        .filter(({ notas }) => notas.every((n) => n > 0))
        .map(({ p, notas }) => ({ p, total: notas.reduce((a, b) => a + b, 0) }))
        .sort((a, b) => b.total - a.total)
        .map(({ p }) => p);
    encontrados = classificar(pontos);
    if (!encontrados.length) {
      encontrados = classificar((t, f) => pontos(t, f) || pontosParecidos(t, f));
      aproximado = encontrados.length > 0;
    }
    if (!encontrados.length) {
      encontrados = semPormenores(fichas, termos.filter(essencial));
      parcial = encontrados.length > 0;
    }
  }
  return { produtos: ordenar(encontrados, filtros.ordem), aproximado, parcial };
}

/** A primeira palavra diz que peça é e tem de estar no nome. Das outras, contam as que baterem certo. */
function semPormenores(fichas: { p: Produto; f: Ficha }[], termos: string[]): Produto[] {
  const [peca, ...resto] = termos;
  if (!peca) return [];
  // Só se há um erro de escrita é que interessam as parecidas: "sensor" não é "tensor".
  const certas = fichas.filter(({ f }) => pontos(peca, f) >= 40);
  const candidatos = (certas.length ? certas : fichas.filter(({ f }) => pontosParecidos(peca, f) >= 20))
    .map(({ p, f }) => {
      const notas = resto.map((t) => pontos(t, f) || pontosParecidos(t, f));
      return { p, certas: notas.filter(Boolean).length, total: notas.reduce((a, b) => a + b, pontos(peca, f) || pontosParecidos(peca, f)) };
    });
  const melhor = Math.max(0, ...candidatos.map((c) => c.certas));
  return candidatos.filter((c) => c.certas === melhor).sort((a, b) => b.total - a.total).map((c) => c.p);
}

function ordenar(produtos: Produto[], ordem: Ordem): Produto[] {
  const porNome = (a: Produto, b: Produto) => a.nome.localeCompare(b.nome, "pt");
  const porPreco = (sentido: 1 | -1) => (a: Produto, b: Produto) => {
    if (a.preco === null || b.preco === null) return Number(a.preco === null) - Number(b.preco === null);
    return (a.preco - b.preco) * sentido;
  };
  switch (ordem) {
    case "nome": return [...produtos].sort(porNome);
    case "nome-desc": return [...produtos].sort((a, b) => porNome(b, a));
    case "preco": return [...produtos].sort(porPreco(1));
    case "preco-desc": return [...produtos].sort(porPreco(-1));
    default: return [...produtos];
  }
}

export function contarPorCategoria(produtos: Produto[]): Record<string, number> {
  const contas: Record<string, number> = {};
  for (const p of produtos) contas[p.categoria] = (contas[p.categoria] ?? 0) + 1;
  return contas;
}

export function lerFiltros(params: URLSearchParams, categorias: Categoria[]): Filtros {
  const categoria = categorias.find((c) => c.id === params.get("categoria"));
  const tipos = categoria ? categoria.tipos : categorias.flatMap((c) => c.tipos);
  return {
    q: (params.get("q") ?? "").slice(0, 80),
    categoria: categoria?.id ?? "",
    tipo: tipos.find((t) => t.id === params.get("tipo"))?.id ?? "",
    ordem: ORDENS.find((o) => o.id === params.get("ordem"))?.id ?? "relevancia",
  };
}

export function escreverFiltros(filtros: Filtros): string {
  const params = new URLSearchParams();
  for (const campo of ["q", "categoria", "tipo", "ordem"] as const) {
    if (filtros[campo] && filtros[campo] !== filtrosVazios[campo]) params.set(campo, filtros[campo]);
  }
  return params.toString();
}

/** A página da peça ou, se a loja a retirou do catálogo, a da categoria dela. */
export const paginaDaPeca = (produtos: Pick<Produto, "id">[], { id, categoria }: Pick<Produto, "id" | "categoria">): string =>
  produtos.some((p) => p.id === id) ? `/pecas/${id}/` : `/catalogo/${categoria}/`;
