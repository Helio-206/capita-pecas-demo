import { describe, expect, test } from "vitest";
import catalogo from "#dados/catalogo.json";
import loja from "#dados/loja.json";
import viaturas from "#dados/viaturas.json";
import { esquemaLoja, esquemaViaturas, validarCatalogo } from "./esquemas";

const copia = () => structuredClone(catalogo) as typeof catalogo;
const erros = (dados: unknown) => { const r = validarCatalogo(dados); return r.ok ? [] : r.erros; };

describe("dados do site", () => {
  test("o catálogo, a loja e as viaturas publicados são válidos", () => {
    expect(erros(catalogo)).toEqual([]);
    expect(esquemaLoja.safeParse(loja).error?.issues ?? []).toEqual([]);
    expect(esquemaViaturas.safeParse(viaturas).error?.issues ?? []).toEqual([]);
  });
  test("só há preço onde a loja publicou um preço, e com data", () => {
    const comPreco = catalogo.produtos.filter((p) => p.preco !== null);
    expect(comPreco.map((p) => [p.preco, p.precoPublicadoEm, p.origem])).toEqual([[70000, "2026-11-13", "publicado"]]);
  });
  test("todas as referências são de demonstração", () => {
    for (const p of catalogo.produtos) expect(p.referencia).toMatch(/^DEMO-/);
  });
  test("nenhum texto promete stock, garantia ou desconto", () => {
    expect(JSON.stringify(catalogo)).not.toMatch(/em stock|disponível já|garantia de|desconto|promoção|original de fábrica/i);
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
