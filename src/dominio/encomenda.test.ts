import { describe, expect, test } from "vitest";
import { adicionarLivre, adicionarProduto, alterarQuantidade, codigoPedido, completude, encomendaVazia, esquemaEncomenda, LINHAS_MAXIMAS, remover, repor, semLugar, somaConhecida, textoSoma, totalArtigos } from "./encomenda";
import { viaturaVazia } from "./viatura";

const comDuas = adicionarProduto(adicionarProduto(encomendaVazia, "vela"), "disco", 2);

describe("adicionar artigos", () => {
  test("o mesmo artigo soma na mesma linha", () => {
    const e = adicionarProduto(adicionarProduto(encomendaVazia, "vela", 2), "vela", 3);
    expect(e.linhas).toHaveLength(1);
    expect(e.linhas[0]).toMatchObject({ produtoId: "vela", quantidade: 5 });
  });
  test("nunca passa de 99 unidades", () => {
    expect(adicionarProduto(adicionarProduto(encomendaVazia, "vela", 98), "vela", 5).linhas[0]?.quantidade).toBe(99);
  });
  test("aceita uma peça fora do catálogo, com a referência gravada", () => {
    const e = adicionarLivre(encomendaVazia, { descricao: "  Bomba de direcção ", referencia: " 44310-0K010 " });
    expect(e.linhas[0]).toMatchObject({ tipo: "livre", descricao: "Bomba de direcção", referencia: "44310-0K010", quantidade: 1 });
  });
  test("duas peças livres diferentes ficam em linhas diferentes", () => {
    const e = adicionarLivre(adicionarLivre(encomendaVazia, { descricao: "Espelho", referencia: "" }), { descricao: "Farol", referencia: "" });
    expect(new Set(e.linhas.map((l) => l.chave)).size).toBe(2);
  });
  test("não altera a encomenda anterior", () => {
    adicionarProduto(encomendaVazia, "vela");
    expect(encomendaVazia.linhas).toEqual([]);
  });
});

describe("limite de linhas", () => {
  test("com a encomenda cheia só cabe mais do que já lá está", () => {
    let e = encomendaVazia;
    for (let i = 0; i < LINHAS_MAXIMAS; i++) { expect(semLugar(e, `p${i}`)).toBe(false); e = adicionarProduto(e, `p${i}`); }
    expect(esquemaEncomenda.safeParse(e).success).toBe(true);
    expect(semLugar(e, "outra")).toBe(true);
    expect(semLugar(e)).toBe(true);
    expect(semLugar(e, "p3")).toBe(false);
  });
});

describe("quantidades e remoção", () => {
  test("altera a quantidade só dessa linha", () => {
    const e = alterarQuantidade(comDuas, "produto:disco", 7);
    expect(e.linhas.map((l) => l.quantidade)).toEqual([1, 7]);
  });
  test("a quantidade fica entre 1 e 99 e sempre inteira", () => {
    expect(alterarQuantidade(comDuas, "produto:disco", 0).linhas[1]?.quantidade).toBe(1);
    expect(alterarQuantidade(comDuas, "produto:disco", 500).linhas[1]?.quantidade).toBe(99);
    expect(alterarQuantidade(comDuas, "produto:disco", Number.NaN).linhas[1]?.quantidade).toBe(1);
    expect(alterarQuantidade(comDuas, "produto:disco", 2.7).linhas[1]?.quantidade).toBe(2);
  });
  test("remover e repor devolve a linha ao mesmo sítio", () => {
    const { encomenda, removida } = remover(comDuas, "produto:vela");
    expect(encomenda.linhas.map((l) => l.chave)).toEqual(["produto:disco"]);
    expect(repor(encomenda, removida!).linhas).toEqual(comDuas.linhas);
  });
  test("remover uma linha que não existe não estraga nada", () => {
    expect(remover(comDuas, "produto:nada")).toEqual({ encomenda: comDuas, removida: null });
  });
  test("o total conta unidades, não linhas", () => {
    expect(totalArtigos(comDuas)).toBe(3);
  });
});

describe("completude (a engrenagem fecha com os dados do pedido)", () => {
  const viatura = { ...viaturaVazia, marca: "Suzuki", modelo: "Celerio", ano: "2016" };
  test("uma encomenda sem artigos não tem nada para fechar", () => {
    expect(completude(encomendaVazia, viatura)).toEqual({ dentes: 0, falta: ["artigos"] });
  });
  test("só com artigos falta tudo o resto", () => {
    expect(completude(comDuas, viaturaVazia)).toEqual({ dentes: 0, falta: ["viatura", "entrega", "nome"] });
  });
  test("cada dado preenchido fecha um dente", () => {
    expect(completude(comDuas, viatura)).toEqual({ dentes: 1, falta: ["entrega", "nome"] });
    expect(completude({ ...comDuas, entrega: { modo: "loja", zona: "" } }, viatura).dentes).toBe(2);
    expect(completude({ ...comDuas, entrega: { modo: "loja", zona: "" }, nome: "Ana" }, viatura)).toEqual({ dentes: 3, falta: [] });
  });
  test("entrega ao domicílio só conta com a zona indicada", () => {
    expect(completude({ ...comDuas, entrega: { modo: "domicilio", zona: " " } }, viatura).falta).toContain("entrega");
    expect(completude({ ...comDuas, entrega: { modo: "domicilio", zona: "Golfe 2" } }, viatura).falta).not.toContain("entrega");
  });
});

describe("codigoPedido", () => {
  test("leva a data de Luanda e quatro letras fáceis de ditar ao telefone", () => {
    expect(codigoPedido(new Date("2026-12-23T23:30:00Z"), () => 0)).toBe("CP-241226-2222");
    expect(codigoPedido(new Date("2026-12-23T10:00:00Z"))).toMatch(/^CP-231226-[2-9A-HJ-NP-Z]{4}$/);
  });
});

describe("somaConhecida", () => {
  const produtos = [{ id: "vela", preco: null }, { id: "disco", preco: 45000 }, { id: "tubo", preco: 70000 }];
  test("soma só o que tem preço, vezes a quantidade, e conta o que falta orçamentar", () => {
    const e = adicionarLivre(adicionarProduto(comDuas, "tubo"), { descricao: "Espelho", referencia: "" });
    expect(somaConhecida(e, produtos)).toEqual({ valor: 160000, semPreco: 2 });
  });
  test("conta unidades por orçamentar, como o total de artigos", () => {
    expect(somaConhecida(adicionarProduto(adicionarProduto(encomendaVazia, "vela", 4), "tubo"), produtos)).toEqual({ valor: 70000, semPreco: 4 });
  });
  test("sem nenhum preço não há soma para mostrar", () => {
    expect(somaConhecida(adicionarProduto(encomendaVazia, "vela"), produtos)).toBeNull();
    expect(somaConhecida(encomendaVazia, produtos)).toBeNull();
  });
  test("um artigo que saiu do catálogo conta como por orçamentar", () => {
    expect(somaConhecida(adicionarProduto(adicionarProduto(encomendaVazia, "sumiu"), "tubo"), produtos)).toEqual({ valor: 70000, semPreco: 1 });
  });
  test("o texto nunca esconde o que falta", () => {
    expect(textoSoma({ valor: 160000, semPreco: 2 })).toBe("160.000,00 Kz, mais 2 artigos por orçamentar");
    expect(textoSoma({ valor: 70000, semPreco: 1 })).toBe("70.000,00 Kz, mais 1 artigo por orçamentar");
    expect(textoSoma({ valor: 70000, semPreco: 0 })).toBe("70.000,00 Kz");
  });
});
