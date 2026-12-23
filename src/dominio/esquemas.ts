import { z } from "zod";

const identificador = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "use só letras minúsculas, números e hífenes.");
const data = z.iso.date("use uma data no formato AAAA-MM-DD.");
const hora = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "use uma hora no formato 08:00.");

/** De onde vem a informação de cada artigo. É isto que separa o que é real do que é exemplo. */
export const ORIGENS = ["publicado", "anunciado", "exemplo"] as const;

export const esquemaProduto = z.object({
  id: identificador,
  referencia: z.string().trim().min(3, "escreva pelo menos 3 caracteres.").max(40, "use no máximo 40 caracteres."),
  nome: z.string().trim().min(2, "escreva pelo menos 2 letras.").max(80, "use no máximo 80 letras."),
  categoria: z.string().min(1, "escolha uma categoria."),
  tipo: z.string().min(1, "escolha um tipo de peça."),
  resumo: z.string().trim().max(140, "use no máximo 140 letras."),
  descricao: z.string().trim().max(1200, "use no máximo 1200 letras."),
  sinais: z.array(z.string().max(200)).max(8),
  confirmar: z.array(z.string().max(200)).max(8),
  sinonimos: z.array(z.string().max(60)).max(20),
  imagens: z.array(z.string().min(1)).min(1, "escolha pelo menos uma imagem.").max(6),
  preco: z.number("use um número maior do que zero, ou deixe vazio.").positive("use um número maior do que zero, ou deixe vazio.").max(999_999_999, "o valor é demasiado alto.").nullable(),
  precoPublicadoEm: data.nullable(),
  origem: z.enum(ORIGENS),
  viaturas: z.array(z.object({ marca: z.string().min(1), modelo: z.string().min(1) })).max(40),
  destaque: z.boolean(),
});
export type Produto = z.infer<typeof esquemaProduto>;

export const esquemaCategoria = z.object({
  id: identificador,
  nome: z.string().min(2),
  grupo: z.enum(["motores", "pecas", "acessorios"]),
  resumo: z.string(),
  imagem: z.string().min(1),
  tipos: z.array(z.object({ id: identificador, nome: z.string().min(2) })).min(1),
});
export type Categoria = z.infer<typeof esquemaCategoria>;

export const esquemaCatalogo = z.object({
  versao: z.literal(1),
  categorias: z.array(esquemaCategoria).min(1),
  produtos: z.array(esquemaProduto).min(1),
});
export type Catalogo = z.infer<typeof esquemaCatalogo>;

export const esquemaLoja = z.object({
  versao: z.literal(1),
  nome: z.string().min(2, "escreva o nome da loja."),
  actividade: z.string().min(2),
  lema: z.string().min(2),
  consultadoEm: data,
  indicativo: z.string().regex(/^\d{1,3}$/),
  telefones: z.array(z.object({
    numero: z.string().regex(/^9\d{2} \d{3} \d{3}$/, "escreva nove algarismos, por exemplo 939 129 152."),
    whatsapp: z.boolean(),
  })).min(1, "indique pelo menos um telefone."),
  morada: z.object({ linhas: z.array(z.string().min(2)).min(1, "escreva a morada."), referencia: z.string(), mapa: z.string() }),
  horario: z.array(z.object({ dias: z.array(z.number().int().min(0).max(6)).min(1), abre: hora, fecha: hora }).refine((t) => t.abre < t.fecha, "a hora de fecho tem de ser depois da abertura.")),
  redes: z.array(z.object({ nome: z.string(), etiqueta: z.string(), url: z.url() })),
  servicos: z.array(z.object({ id: identificador, titulo: z.string(), texto: z.string(), estado: z.enum(["anunciado", "brevemente"]), publicadoEm: data })),
});
export type Loja = z.infer<typeof esquemaLoja>;

export const esquemaViaturas = z.object({
  versao: z.literal(1),
  marcas: z.array(z.object({ nome: z.string().min(2), modelos: z.array(z.string().min(1)).min(1) })).min(1),
});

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
