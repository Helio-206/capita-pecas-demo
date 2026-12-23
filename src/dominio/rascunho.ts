import type { Catalogo, Produto } from "./esquemas";
import { normalizar } from "./texto";

/** "Tubo de Água p/ Hilux" → "tubo-de-agua-p-hilux", sem repetir os que já existem. */
export function identificadorNovo(nome: string, existentes: string[]): string {
  const base = normalizar(nome).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/, "") || "artigo";
  if (!existentes.includes(base)) return base;
  let n = 2;
  while (existentes.includes(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

/** Quem cria um artigo na administração é a loja: nasce como artigo dela, sem preço e sem fotografia. */
export function artigoNovo({ categorias, produtos }: Catalogo, categoriaId: string): Produto {
  const categoria = categorias.find((c) => c.id === categoriaId) ?? categorias[0]!;
  const referencias = new Set(produtos.map((p) => p.referencia));
  let n = 1;
  while (referencias.has(`NOVO-${String(n).padStart(2, "0")}`)) n++;
  return {
    id: "", referencia: `NOVO-${String(n).padStart(2, "0")}`, nome: "", categoria: categoria.id, tipo: categoria.tipos[0]!.id,
    resumo: "", descricao: "", sinais: [], confirmar: [], sinonimos: [], imagens: [],
    preco: null, precoPublicadoEm: null, origem: "publicado", viaturas: [], destaque: false,
  };
}

/** Substitui o artigo com o mesmo identificador ou, se for novo, põe-no em primeiro lugar. */
export function guardarArtigo(c: Catalogo, artigo: Produto): Catalogo {
  const existe = c.produtos.some((p) => p.id === artigo.id);
  return { ...c, produtos: existe ? c.produtos.map((p) => (p.id === artigo.id ? artigo : p)) : [artigo, ...c.produtos] };
}

export function retirarArtigo(c: Catalogo, id: string): Catalogo {
  return { ...c, produtos: c.produtos.filter((p) => p.id !== id) };
}

const comChavesOrdenadas = (_: string, v: unknown) =>
  v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v;

/** Compara dois ficheiros de dados. A ordem das chaves não conta: um formulário e um ficheiro escrevem-nas de maneira diferente. */
export const mesmosDados = (a: unknown, b: unknown) => JSON.stringify(a, comChavesOrdenadas) === JSON.stringify(b, comChavesOrdenadas);

export type Alteracoes = { novos: number; alterados: number; retirados: number; total: number };

/** Compara o rascunho deste navegador com o catálogo publicado. */
export function contarAlteracoes(base: Catalogo, actual: Catalogo): Alteracoes {
  const antes = new Map(base.produtos.map((p) => [p.id, p]));
  let novos = 0;
  let alterados = 0;
  for (const p of actual.produtos) {
    const anterior = antes.get(p.id);
    if (anterior === undefined) novos++;
    else if (!mesmosDados(anterior, p)) alterados++;
    antes.delete(p.id);
  }
  return { novos, alterados, retirados: antes.size, total: novos + alterados + antes.size };
}

/** As doze peças do cartaz que a loja usa nas redes sociais, pela mesma ordem. */
export const DO_CARTAZ = ["bomba-combustivel", "segmentos", "sensor-temperatura", "motor-gasolina", "radiador", "pistao-biela", "valvula-solenoide", "motor-arranque", "cambota", "filtro-oleo", "braco-suspensao", "terminal-direccao"];

/** Os artigos marcados para a página inicial, pela ordem do cartaz da loja. */
export function pecasEmDestaque(produtos: Produto[], cartaz: string[], maximo: number): Produto[] {
  const lugar = (p: Produto) => { const i = cartaz.indexOf(p.id); return i < 0 ? cartaz.length : i; };
  return produtos.filter((p) => p.destaque).sort((a, b) => lugar(a) - lugar(b)).slice(0, maximo);
}
