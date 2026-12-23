import { describe, expect, test } from "vitest";
import type { Catalogo, Produto } from "./esquemas";
import { validarCatalogo } from "./esquemas";
import { artigoNovo, contarAlteracoes, DO_CARTAZ, guardarArtigo, identificadorNovo, mesmosDados, pecasEmDestaque, retirarArtigo } from "./rascunho";
import catalogoDoSite from "#dados/catalogo.json";

const artigo = (id: string, categoria: string, tipo: string): Produto => ({
  id, referencia: `REF-${id}`, nome: `Artigo ${id}`, categoria, tipo, resumo: "", descricao: "", sinais: [], confirmar: [], sinonimos: [],
  imagens: ["x"], preco: null, precoPublicadoEm: null, origem: "exemplo", viaturas: [], destaque: false,
});
const alternador = artigo("alternador", "electrico", "carga");
const catalogo: Catalogo = {
  versao: 1,
  categorias: [
    { id: "electrico", nome: "Eléctrico", grupo: "pecas", resumo: "", imagem: "x", tipos: [{ id: "carga", nome: "Carga" }] },
    { id: "travoes", nome: "Travões", grupo: "pecas", resumo: "", imagem: "x", tipos: [{ id: "pastilhas", nome: "Pastilhas" }] },
  ],
  produtos: [artigo("disco", "travoes", "pastilhas"), alternador, artigo("bateria", "electrico", "carga")],
};

describe("identificadorNovo", () => {
  test("tira acentos, espaços e sinais do nome", () => {
    expect(identificadorNovo("Tubo de Água p/ Hilux (2.5)", [])).toBe("tubo-de-agua-p-hilux-2-5");
  });
  test("não repete um identificador que já existe", () => {
    expect(identificadorNovo("Alternador", ["alternador", "alternador-2"])).toBe("alternador-3");
  });
  test("um nome sem letras nem números ainda dá um identificador válido", () => {
    expect(identificadorNovo("???", [])).toBe("artigo");
  });
});

describe("guardarArtigo", () => {
  test("substitui o artigo no mesmo sítio, sem mexer nos outros", () => {
    const novo = guardarArtigo(catalogo, { ...alternador, preco: 85000 });
    expect(novo.produtos.map((p) => [p.id, p.preco])).toEqual([["disco", null], ["alternador", 85000], ["bateria", null]]);
    expect(alternador.preco).toBeNull();
  });
  test("um artigo novo entra em primeiro lugar", () => {
    const novo = guardarArtigo(catalogo, { ...alternador, id: "outro", referencia: "NOVO-01" });
    expect(novo.produtos[0]?.id).toBe("outro");
  });
});

describe("artigoNovo", () => {
  test("nasce na categoria pedida, sem preço, e fica válido assim que tem nome", () => {
    const novo = artigoNovo(catalogo, "travoes");
    expect(novo).toMatchObject({ categoria: "travoes", preco: null, nome: "", referencia: "NOVO-01" });
    const com = guardarArtigo(catalogo, { ...novo, id: "calcos", nome: "Calços" });
    expect(validarCatalogo(com).ok).toBe(true);
  });
  test("não traz uma fotografia emprestada nem se diz um exemplo: é um artigo da loja", () => {
    expect(artigoNovo(catalogo, "travoes")).toMatchObject({ imagens: [], origem: "publicado", precoPublicadoEm: null });
  });
  test("a referência sugerida não repete as que já existem", () => {
    const com = guardarArtigo(catalogo, { ...artigoNovo(catalogo, "travoes"), id: "calcos", nome: "Calços" });
    expect(artigoNovo(com, "travoes").referencia).toBe("NOVO-02");
  });
});

describe("mesmosDados", () => {
  test("a ordem das chaves não conta, a das listas conta", () => {
    expect(mesmosDados({ a: 1, b: { c: [1, 2], d: null } }, { b: { d: null, c: [1, 2] }, a: 1 })).toBe(true);
    expect(mesmosDados({ a: [1, 2] }, { a: [2, 1] })).toBe(false);
  });
  test("um campo opcional por preencher é o mesmo que não o ter", () => {
    expect(mesmosDados({ a: 1, b: undefined }, { a: 1 })).toBe(true);
    expect(mesmosDados({ a: 1, b: null }, { a: 1 })).toBe(false);
  });
});

describe("contarAlteracoes", () => {
  test("sem mudanças dá zero", () => {
    expect(contarAlteracoes(catalogo, catalogo)).toEqual({ novos: 0, alterados: 0, retirados: 0, total: 0 });
  });
  test("conta novos, alterados e retirados", () => {
    let c = guardarArtigo(catalogo, { ...alternador, preco: 85000 });
    c = guardarArtigo(c, { ...alternador, id: "outro", referencia: "NOVO-01" });
    c = retirarArtigo(c, "bateria");
    expect(contarAlteracoes(catalogo, c)).toEqual({ novos: 1, alterados: 1, retirados: 1, total: 3 });
  });
  test("repor o valor antigo deixa de contar como alteração", () => {
    const c = guardarArtigo(guardarArtigo(catalogo, { ...alternador, preco: 85000 }), { ...alternador });
    expect(contarAlteracoes(catalogo, c).total).toBe(0);
  });
});

describe("as peças do cartaz", () => {
  test("são doze, estão marcadas para a página inicial e a loja anuncia-as mesmo", () => {
    const produtos = (catalogoDoSite as Catalogo).produtos;
    expect(new Set(DO_CARTAZ).size).toBe(12);
    expect(produtos.filter((p) => p.destaque).map((p) => p.id).sort()).toEqual([...DO_CARTAZ].sort());
    expect(DO_CARTAZ.filter((id) => (produtos.find((p) => p.id === id)?.origem ?? "exemplo") === "exemplo")).toEqual([]);
  });
});

describe("pecasEmDestaque", () => {
  test("seguem a ordem do cartaz; as que não estão no cartaz vão para o fim", () => {
    const produtos = ["c", "a", "x", "b"].map((id) => ({ ...alternador, id, destaque: true }));
    expect(pecasEmDestaque(produtos, ["a", "b", "c"], 12).map((p) => p.id)).toEqual(["a", "b", "c", "x"]);
  });
  test("mostra só as marcadas, até ao limite", () => {
    const produtos = ["a", "b", "c"].map((id) => ({ ...alternador, id, destaque: id !== "b" }));
    expect(pecasEmDestaque(produtos, ["a", "b", "c"], 1).map((p) => p.id)).toEqual(["a"]);
  });
});
