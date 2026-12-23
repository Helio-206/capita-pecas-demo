import { describe, expect, test } from "vitest";
import { avaliarCompatibilidade } from "./compatibilidade";
import { viaturaVazia } from "./viatura";

const tubo = { nome: "Tubo de água", viaturas: [{ marca: "Suzuki", modelo: "Celerio" }] };
const pastilhas = { nome: "Pastilhas de travão", viaturas: [] };
const celerio = { ...viaturaVazia, marca: "Suzuki", modelo: "Celerio", ano: "2016" };

describe("avaliarCompatibilidade", () => {
  test("sem dados da loja fica sempre por confirmar", () => {
    const r = avaliarCompatibilidade(pastilhas, celerio);
    expect(r.estado).toBe("por-confirmar");
    expect(r.texto).toBe("Compatibilidade com Suzuki Celerio 2016 por confirmar com o vendedor.");
  });
  test("quando a loja publicou a peça para esse modelo, diz isso e continua a pedir confirmação do ano", () => {
    const r = avaliarCompatibilidade(tubo, celerio);
    expect(r.estado).toBe("publicada");
    expect(r.texto).toBe("A Capita publicou esta peça para Suzuki Celerio. Confirme o ano 2016 com o vendedor.");
  });
  test("reconhece o modelo publicado mesmo escrito em minúsculas", () => {
    expect(avaliarCompatibilidade(tubo, { ...celerio, marca: "suzuki", modelo: "celerio" }).estado).toBe("publicada");
  });
  test("peça publicada para outro modelo avisa que não é para esta viatura", () => {
    const r = avaliarCompatibilidade(tubo, { ...celerio, marca: "Toyota", modelo: "Hilux" });
    expect(r.estado).toBe("outra-viatura");
    expect(r.texto).toBe("A Capita publicou esta peça para Suzuki Celerio, não para Toyota Hilux.");
  });
  test("sem viatura indicada, pede-a", () => {
    expect(avaliarCompatibilidade(pastilhas, viaturaVazia).estado).toBe("sem-viatura");
  });
  test("nunca afirma que uma peça serve", () => {
    for (const p of [tubo, pastilhas]) for (const v of [celerio, viaturaVazia]) expect(avaliarCompatibilidade(p, v).texto).not.toMatch(/\bserve\b|\bcompatível\b|garantid/i);
  });
});
