import { describe, expect, test } from "vitest";
import { acertarNomes, interpretarPesquisa, textoViatura, validarAno, viaturaCompleta, viaturaVazia } from "./viatura";

const marcas = [
  { nome: "Toyota", modelos: ["Hilux", "Land Cruiser", "Land Cruiser Prado"] },
  { nome: "Suzuki", modelos: ["Celerio", "Swift"] },
  { nome: "Mercedes-Benz", modelos: ["Classe C"] },
  { nome: "Peugeot", modelos: ["206", "3008"] },
  { nome: "Ford", modelos: ["Escape", "Ranger"] },
];

describe("textoViatura", () => {
  test("junta o que foi preenchido, por ordem", () => {
    expect(textoViatura({ ...viaturaVazia, marca: "Suzuki", modelo: "Celerio", ano: "2016", motor: "gasolina" })).toBe("Suzuki Celerio 2016, gasolina");
  });
  test("vazia não produz texto", () => {
    expect(textoViatura(viaturaVazia)).toBe("");
  });
});

describe("viaturaCompleta", () => {
  test("precisa de marca, modelo e ano", () => {
    const v = { ...viaturaVazia, marca: "Suzuki", modelo: "Celerio" };
    expect(viaturaCompleta(v)).toBe(false);
    expect(viaturaCompleta({ ...v, ano: "2016" })).toBe(true);
  });
  test("um ano impossível não conta como preenchido", () => {
    const v = { ...viaturaVazia, marca: "Toyota", modelo: "Hilux" };
    const hoje = new Date("2026-12-23T10:00:00Z");
    expect(["1850", "2099", "2027"].map((ano) => viaturaCompleta({ ...v, ano }, hoje))).toEqual([false, false, true]);
  });
});

describe("validarAno", () => {
  const hoje = new Date("2026-12-23T10:00:00Z");
  test("aceita entre 1970 e o ano seguinte", () => {
    expect(validarAno("2016", hoje)).toBeNull();
    expect(validarAno("2027", hoje)).toBeNull();
  });
  test("explica o que está errado", () => {
    expect(validarAno("16", hoje)).toBe("Escreva o ano com quatro algarismos, por exemplo 2016.");
    expect(validarAno("1950", hoje)).toBe("O ano tem de estar entre 1970 e 2027.");
    expect(validarAno("2040", hoje)).toBe("O ano tem de estar entre 1970 e 2027.");
  });
});

describe("interpretarPesquisa", () => {
  test("separa a peça da viatura quando a pessoa escreve tudo junto", () => {
    expect(interpretarPesquisa("pastilhas hilux 2015", marcas)).toEqual({ termos: "pastilhas", viatura: { marca: "Toyota", modelo: "Hilux", ano: "2015" } });
  });
  test("escolhe o modelo mais comprido que encaixa", () => {
    expect(interpretarPesquisa("radiador land cruiser prado", marcas).viatura).toEqual({ marca: "Toyota", modelo: "Land Cruiser Prado", ano: "" });
  });
  test("reconhece só a marca", () => {
    expect(interpretarPesquisa("velas para mercedes-benz", marcas)).toEqual({ termos: "velas para", viatura: { marca: "Mercedes-Benz", modelo: "", ano: "" } });
  });
  test("um modelo que é só número precisa da marca ao lado", () => {
    expect(interpretarPesquisa("sensor 206", marcas).viatura).toBeNull();
    expect(interpretarPesquisa("sensor peugeot 206", marcas).viatura).toEqual({ marca: "Peugeot", modelo: "206", ano: "" });
  });
  test("“escape” é a peça, a não ser que venha logo a seguir a Ford", () => {
    expect(interpretarPesquisa("escape", marcas)).toEqual({ termos: "escape", viatura: null });
    expect(interpretarPesquisa("escape ford ranger", marcas)).toEqual({ termos: "escape", viatura: { marca: "Ford", modelo: "Ranger", ano: "" } });
    expect(interpretarPesquisa("pastilhas ford escape 2012", marcas)).toEqual({ termos: "pastilhas", viatura: { marca: "Ford", modelo: "Escape", ano: "2012" } });
  });
  test("sem viatura devolve a pesquisa intacta", () => {
    expect(interpretarPesquisa("bomba de água", marcas)).toEqual({ termos: "bomba de água", viatura: null });
  });
});

describe("acertarNomes", () => {
  test("escreve a marca e o modelo como o fabricante os escreve", () => {
    expect(acertarNomes({ ...viaturaVazia, marca: "suzuki ", modelo: "CELERIO" }, marcas)).toMatchObject({ marca: "Suzuki", modelo: "Celerio" });
  });
  test("uma marca que não está na lista fica como a pessoa escreveu", () => {
    expect(acertarNomes({ ...viaturaVazia, marca: " Lada", modelo: "Niva " }, marcas)).toMatchObject({ marca: "Lada", modelo: "Niva" });
  });
});
