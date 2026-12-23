import { existsSync } from "node:fs";
import { describe, expect, test } from "vitest";
import catalogo from "#dados/catalogo.json";
import loja from "#dados/loja.json";
import viaturas from "#dados/viaturas.json";
import registo from "@/gerado/imagens.json";
import { errosDoProduto, esquemaLoja, esquemaViaturas, exemplosComPreco, validarCatalogo, validarLoja, type Catalogo } from "./esquemas";

const copia = () => structuredClone(catalogo) as typeof catalogo;
const erros = (dados: unknown) => { const r = validarCatalogo(dados); return r.ok ? [] : r.erros; };

describe("dados do site", () => {
  test("o catálogo, a loja e as viaturas publicados são válidos", () => {
    expect(erros(catalogo)).toEqual([]);
    expect(esquemaLoja.safeParse(loja).error?.issues ?? []).toEqual([]);
    expect(esquemaViaturas.safeParse(viaturas).error?.issues ?? []).toEqual([]);
  });
  test("nenhum exemplo aparece com preço (se o preço é da loja, o artigo tem de dizer que foi publicado por ela)", () => {
    expect(exemplosComPreco(catalogo as Catalogo).map((p) => p.nome)).toEqual([]);
  });
  test("os telefones só estão escritos num sítio, para mudarem em todo o lado de uma vez", () => {
    expect(JSON.stringify([loja.servicos, loja.morada, catalogo])).not.toMatch(/9\d{2} ?\d{3} ?\d{3}/);
  });
  test("todas as imagens do catálogo existem, nos dois formatos", () => {
    const usadas = [...catalogo.produtos.flatMap((p) => p.imagens), ...catalogo.categorias.map((c) => c.imagem)].filter((i) => !i.startsWith("data:image/"));
    const larguras = registo as Record<string, { larguras: number[] }>;
    const falta = [...new Set(usadas)].filter((nome) => !larguras[nome]?.larguras.every((l) => ["avif", "webp"].every((f) => existsSync(`public/img/pecas/${nome}-${l}.${f}`))));
    expect(falta).toEqual([]);
  });
  test("nenhum exemplo promete stock, garantia ou desconto", () => {
    expect(JSON.stringify(catalogo.produtos.filter((p) => p.origem !== "publicado"))).not.toMatch(/em stock|disponível já|garantia de|desconto|promoção|original de fábrica/i);
  });
});

describe("exemplosComPreco", () => {
  test("dá só os artigos com preço que ainda estão como exemplo", () => {
    const c = copia() as Catalogo;
    for (const p of c.produtos) p.preco = null;
    Object.assign(c.produtos[0]!, { preco: 25000, origem: "exemplo" });
    Object.assign(c.produtos[1]!, { preco: 25000, origem: "anunciado" });
    Object.assign(c.produtos[2]!, { preco: 25000, origem: "publicado" });
    expect(exemplosComPreco(c).map((p) => p.id)).toEqual([c.produtos[0]!.id, c.produtos[1]!.id]);
  });
});

describe("errosDoProduto", () => {
  const artigo = catalogo.produtos[0]!;
  const longo = (n: number) => "x".repeat(n);
  test("nas listas, explica o limite em português", () => {
    expect(errosDoProduto({ ...artigo, sinais: Array(9).fill("ruído") })).toEqual({ sinais: "use no máximo 8 linhas." });
    expect(errosDoProduto({ ...artigo, confirmar: ["ok", longo(201)] })).toEqual({ confirmar: "cada linha pode ter até 200 letras." });
    expect(errosDoProduto({ ...artigo, sinonimos: Array(21).fill("nome") })).toEqual({ sinonimos: "use no máximo 20 nomes." });
    expect(errosDoProduto({ ...artigo, sinonimos: [longo(61)] })).toEqual({ sinonimos: "cada nome pode ter até 60 letras. Separe-os com vírgulas." });
  });
  test("um artigo sem fotografia é aceite: a loja pode tirá-la depois", () => {
    expect(errosDoProduto({ ...artigo, imagens: [] })).toEqual({});
  });
});

describe("esquemaLoja", () => {
  const erroEm = (parte: object) => esquemaLoja.safeParse({ ...loja, ...parte }).error?.issues.map((i) => i.message) ?? [];
  test("a ligação do mapa tem de ser um endereço completo", () => {
    expect(erroEm({ morada: { ...loja.morada, mapa: "maps.app.goo.gl/x" } })).toEqual(["cole a ligação completa, a começar por https://"]);
    expect(erroEm({ morada: { ...loja.morada, mapa: "https://maps.app.goo.gl/x" } })).toEqual([]);
  });
  test("aceita os dias em que a loja diz que não abre, e dados já confirmados por ela", () => {
    expect(erroEm({ encerra: [0], consultadoEm: null })).toEqual([]);
  });
});

describe("validarLoja", () => {
  test("aceita o ficheiro publicado e devolve-o igual", () => {
    expect(validarLoja(loja)).toEqual({ ok: true, dados: loja });
  });
  test("diz em português qual é o contacto errado", () => {
    const errada = { ...loja, telefones: [loja.telefones[0], { numero: "12", whatsapp: false }], morada: { ...loja.morada, mapa: "goo.gl/x" }, horario: [{ dias: [1], abre: "17:00", fecha: "08:00" }] };
    expect(validarLoja(errada)).toEqual({ ok: false, erros: [
      { onde: "Telefone 2", mensagem: "escreva nove algarismos, por exemplo 939 129 152." },
      { onde: "Ligação do mapa", mensagem: "cole a ligação completa, a começar por https://" },
      { onde: "Horário", mensagem: "a hora de fecho tem de ser depois da abertura." },
    ] });
  });
  test("um ficheiro a que faltam partes também é recusado", () => {
    const r = validarLoja({ telefones: [] });
    expect(r.ok ? [] : r.erros.map((e) => e.onde)).toContain("Morada");
  });
});

describe("validarCatalogo", () => {
  test("diz qual é o artigo e o que está errado", () => {
    const c = copia(); c.produtos[0]!.nome = "";
    expect(erros(c)).toEqual([{ onde: `Artigo 1 (${c.produtos[0]!.id})`, mensagem: "Nome: escreva pelo menos 2 letras." }]);
  });
  test("recusa dois artigos com o mesmo identificador", () => {
    const c = copia(); c.produtos[1]!.id = c.produtos[0]!.id;
    expect(erros(c).map((e) => e.mensagem)).toContain("Identificador repetido.");
  });
  test("recusa duas referências iguais", () => {
    const c = copia(); c.produtos[1]!.referencia = c.produtos[0]!.referencia;
    expect(erros(c).map((e) => e.mensagem)).toContain("Referência repetida.");
  });
  test("recusa uma categoria que não existe", () => {
    const c = copia(); c.produtos[0]!.categoria = "naves";
    expect(erros(c).map((e) => e.mensagem)).toContain("A categoria não existe no catálogo.");
  });
  test("recusa preços negativos", () => {
    const c = copia(); (c.produtos[0] as { preco: number | null }).preco = -5;
    expect(erros(c).map((e) => e.mensagem)).toContain("Preço: use um número maior do que zero, ou deixe vazio.");
  });
  test("um ficheiro que não é um catálogo dá um erro compreensível", () => {
    expect(erros({ ola: 1 })).toEqual([{ onde: "Ficheiro", mensagem: "Este ficheiro não tem a estrutura de um catálogo." }]);
    expect(erros(null)[0]?.onde).toBe("Ficheiro");
  });
});
