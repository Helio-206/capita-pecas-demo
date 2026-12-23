import { describe, expect, test } from "vitest";
import { notaDeOrigem, porExtenso } from "./origem";

describe("notaDeOrigem", () => {
  const imagens = ["tubo_agua"];
  test("um artigo publicado com preço diz quando foi e pede que se confirme", () => {
    expect(notaDeOrigem({ origem: "publicado", preco: 70000, precoPublicadoEm: "2026-11-13", imagens }))
      .toBe("Artigo e preço publicados pela Capita a 13 de Novembro de 2026. Confirme se o preço ainda está em vigor. A imagem é ilustrativa.");
  });
  test("um artigo publicado sem preço não fala de um preço que não há", () => {
    expect(notaDeOrigem({ origem: "publicado", preco: null, precoPublicadoEm: null, imagens }))
      .toBe("Artigo publicado pela Capita. O preço e o stock estão por confirmar. A imagem é ilustrativa.");
  });
  test("a fotografia que a loja carregou não é uma imagem ilustrativa, e sem fotografia não se fala dela", () => {
    for (const fotos of [["data:image/webp;base64,AAAA", "tubo_agua"], []]) {
      expect(notaDeOrigem({ origem: "publicado", preco: 25000, precoPublicadoEm: null, imagens: fotos })).toBe("Artigo e preço publicados pela Capita. Confirme se o preço ainda está em vigor.");
    }
  });
  test("um exemplo diz sempre que é um exemplo", () => {
    for (const origem of ["exemplo", "anunciado"] as const) {
      expect(notaDeOrigem({ origem, preco: null, precoPublicadoEm: null, imagens })).toMatch(/^Artigo de exemplo\..*A imagem é ilustrativa\.$/);
      expect(notaDeOrigem({ origem, preco: 25000, precoPublicadoEm: null, imagens })).toMatch(/^Artigo de exemplo\./);
    }
  });
});

test("porExtenso escreve a data com o mês em maiúscula, como se usa em Angola", () => {
  expect(porExtenso("2026-11-13")).toBe("13 de Novembro de 2026");
  expect(porExtenso("2027-01-02")).toBe("2 de Janeiro de 2027");
});
