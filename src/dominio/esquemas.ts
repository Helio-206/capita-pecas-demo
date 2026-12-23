// zod/mini valida o mesmo que o Zod completo e pesa muito menos no telemóvel de quem compra.
import * as z from "zod/mini";
import { PRECO_MAXIMO } from "./preco";

const identificador = z.string().check(z.regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "use só letras minúsculas, números e hífenes."));
const data = z.iso.date("use uma data no formato AAAA-MM-DD.");
const hora = z.string().check(z.regex(/^([01]\d|2[0-3]):[0-5]\d$/, "use uma hora no formato 08:00."));
const texto = (minimo: number, aviso?: string) => z.string().check(z.minLength(minimo, aviso));
const frases = z.array(z.string().check(z.maxLength(200, "cada linha pode ter até 200 letras."))).check(z.maxLength(8, "use no máximo 8 linhas."));
const diaDaSemana = z.int().check(z.minimum(0), z.maximum(6));

/** De onde vem a informação de cada artigo. É isto que separa o que é real do que é exemplo. */
export const ORIGENS = ["publicado", "anunciado", "exemplo"] as const;

export const esquemaProduto = z.object({
  id: identificador,
  referencia: z.string().check(z.trim(), z.minLength(3, "escreva pelo menos 3 caracteres."), z.maxLength(40, "use no máximo 40 caracteres.")),
  nome: z.string().check(z.trim(), z.minLength(2, "escreva pelo menos 2 letras."), z.maxLength(80, "use no máximo 80 letras.")),
  categoria: texto(1, "escolha uma categoria."),
  tipo: texto(1, "escolha um tipo de peça."),
  resumo: z.string().check(z.trim(), z.maxLength(140, "use no máximo 140 letras.")),
  descricao: z.string().check(z.trim(), z.maxLength(1200, "use no máximo 1200 letras.")),
  sinais: frases,
  confirmar: frases,
  sinonimos: z.array(z.string().check(z.maxLength(60, "cada nome pode ter até 60 letras. Separe-os com vírgulas."))).check(z.maxLength(20, "use no máximo 20 nomes.")),
  /** A primeira é a principal. Sem nenhuma, o site mostra que falta a fotografia. */
  imagens: z.array(texto(1)).check(z.maxLength(6, "use no máximo 6 fotografias.")),
  preco: z.nullable(z.number("use um número maior do que zero, ou deixe vazio.").check(z.positive("use um número maior do que zero, ou deixe vazio."), z.maximum(PRECO_MAXIMO, "o valor é demasiado alto."))),
  precoPublicadoEm: z.nullable(data),
  origem: z.enum(ORIGENS),
  viaturas: z.array(z.object({ marca: texto(1), modelo: texto(1) })).check(z.maxLength(40)),
  destaque: z.boolean(),
});
export type Produto = z.infer<typeof esquemaProduto>;

export const esquemaCategoria = z.object({
  id: identificador,
  nome: texto(2),
  grupo: z.enum(["motores", "pecas", "acessorios"]),
  resumo: z.string(),
  imagem: texto(1),
  tipos: z.array(z.object({ id: identificador, nome: texto(2) })).check(z.minLength(1)),
});
export type Categoria = z.infer<typeof esquemaCategoria>;

export const esquemaCatalogo = z.object({
  versao: z.literal(1),
  categorias: z.array(esquemaCategoria).check(z.minLength(1)),
  produtos: z.array(esquemaProduto).check(z.minLength(1)),
});
export type Catalogo = z.infer<typeof esquemaCatalogo>;

export const esquemaLoja = z.object({
  versao: z.literal(1),
  nome: texto(2, "escreva o nome da loja."),
  actividade: texto(2),
  lema: texto(2),
  /** Quando os dados foram recolhidos das páginas públicas. null depois de a loja os confirmar. */
  consultadoEm: z.nullable(data),
  indicativo: z.string().check(z.regex(/^\d{1,3}$/)),
  telefones: z.array(z.object({
    numero: z.string().check(z.regex(/^9\d{2} \d{3} \d{3}$/, "escreva nove algarismos, por exemplo 939 129 152.")),
    whatsapp: z.boolean(),
  })).check(z.minLength(1, "indique pelo menos um telefone.")),
  morada: z.object({ linhas: z.array(texto(2)).check(z.minLength(1, "escreva a morada.")), referencia: z.string(), mapa: z.string().check(z.regex(/^https:\/\/\S+$/, "cole a ligação completa, a começar por https://")) }),
  horario: z.array(z.object({ dias: z.array(diaDaSemana).check(z.minLength(1)), abre: hora, fecha: hora })
    .check(z.refine((t) => t.abre < t.fecha, "a hora de fecho tem de ser depois da abertura."))),
  /** Dias em que a loja disse que não abre. Os que não estão aqui nem no horário aparecem como não publicados. */
  encerra: z.optional(z.array(diaDaSemana)),
  redes: z.array(z.object({ nome: z.string(), etiqueta: z.string(), url: z.url() })),
  servicos: z.array(z.object({ id: identificador, titulo: z.string(), texto: z.string(), estado: z.enum(["anunciado", "brevemente"]), publicadoEm: data })),
});
export type Loja = z.infer<typeof esquemaLoja>;

export const esquemaViaturas = z.object({
  versao: z.literal(1),
  marcas: z.array(z.object({ nome: texto(2), modelos: z.array(texto(1)).check(z.minLength(1)) })).check(z.minLength(1)),
});

/** Um exemplo com preço passaria por real. Fica por publicar até a loja o confirmar e o artigo o dizer. */
export const exemplosComPreco = ({ produtos }: Pick<Catalogo, "produtos">): Produto[] => produtos.filter((p) => p.preco !== null && p.origem !== "publicado");

export type ErroDados = { onde: string; mensagem: string };
export type Validacao<T> = { ok: true; dados: T } | { ok: false; erros: ErroDados[] };

const CAMPOS: Record<string, string> = {
  id: "Identificador", referencia: "Referência", nome: "Nome", categoria: "Categoria", tipo: "Tipo de peça", resumo: "Resumo", descricao: "Descrição",
  sinais: "Sinais de desgaste", confirmar: "O que confirmar", sinonimos: "Outros nomes", imagens: "Imagens", preco: "Preço", precoPublicadoEm: "Data do preço",
  origem: "Origem", viaturas: "Viaturas", destaque: "Destaque",
};

/** Traduz os erros de um artigo para "Campo: o que fazer". */
export function errosDoProduto(produto: unknown): Record<string, string> {
  const r = esquemaProduto.safeParse(produto);
  if (r.success) return {};
  const saida: Record<string, string> = {};
  for (const e of r.error.issues) {
    const campo = String(e.path[0] ?? "");
    saida[campo] ??= e.message;
  }
  return saida;
}

export function validarCatalogo(dados: unknown): Validacao<Catalogo> {
  const lista = (dados as { produtos?: unknown } | null)?.produtos;
  if (!Array.isArray(lista) || !Array.isArray((dados as { categorias?: unknown }).categorias)) {
    return { ok: false, erros: [{ onde: "Ficheiro", mensagem: "Este ficheiro não tem a estrutura de um catálogo." }] };
  }
  const erros: ErroDados[] = [];
  const nomeArtigo = (i: number) => { const id = (lista[i] as { id?: unknown } | undefined)?.id; return `Artigo ${i + 1}${typeof id === "string" && id ? ` (${id})` : ""}`; };

  const r = esquemaCatalogo.safeParse(dados);
  if (!r.success) {
    for (const e of r.error.issues) {
      const [raiz, indice, campo] = e.path;
      if (raiz === "produtos" && typeof indice === "number") erros.push({ onde: nomeArtigo(indice), mensagem: `${CAMPOS[String(campo)] ?? String(campo ?? "Artigo")}: ${e.message}` });
      else erros.push({ onde: "Ficheiro", mensagem: `${e.path.join(".") || "Estrutura"}: ${e.message}` });
    }
    return { ok: false, erros };
  }

  const ids = new Set<string>();
  const referencias = new Set<string>();
  r.data.produtos.forEach((p, i) => {
    if (ids.has(p.id)) erros.push({ onde: nomeArtigo(i), mensagem: "Identificador repetido." });
    if (referencias.has(p.referencia)) erros.push({ onde: nomeArtigo(i), mensagem: "Referência repetida." });
    ids.add(p.id);
    referencias.add(p.referencia);
    const categoria = r.data.categorias.find((c) => c.id === p.categoria);
    if (!categoria) erros.push({ onde: nomeArtigo(i), mensagem: "A categoria não existe no catálogo." });
    else if (!categoria.tipos.some((t) => t.id === p.tipo)) erros.push({ onde: nomeArtigo(i), mensagem: "O tipo de peça não existe nesta categoria." });
  });
  return erros.length ? { ok: false, erros } : { ok: true, dados: r.data };
}

const ondeNaLoja = ([raiz, segundo]: PropertyKey[]): string => {
  if (raiz === "telefones") return typeof segundo === "number" ? `Telefone ${segundo + 1}` : "Telefones";
  if (raiz === "morada") return segundo === "mapa" ? "Ligação do mapa" : "Morada";
  return raiz === "horario" || raiz === "encerra" ? "Horário" : `Ficheiro (${String(raiz ?? "estrutura")})`;
};

export function validarLoja(dados: unknown): Validacao<Loja> {
  const r = esquemaLoja.safeParse(dados);
  return r.success ? { ok: true, dados: r.data } : { ok: false, erros: r.error.issues.map((e) => ({ onde: ondeNaLoja(e.path), mensagem: e.message })) };
}
