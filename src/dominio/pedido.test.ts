import { describe, expect, test } from "vitest";
import type { Encomenda } from "./encomenda";
import { mensagemConsulta, mensagemEncomenda } from "./mensagem";
import { anterior, arrumar, esquemaPedidos, jaArrumado, juntarPedido, lerPedido, seguinte, type Pedido } from "./pedido";
import { viaturaVazia } from "./viatura";
import catalogoDoSite from "#dados/catalogo.json";
import exemplos from "#dados/pedidos-exemplo.json";

const produtos = [
  { id: "pastilhas", nome: "Pastilhas de travão", referencia: "DEMO-TRV-01", preco: null },
  { id: "tubo", nome: "Tubo de água para Suzuki Celerio", referencia: "DEMO-ARR-03", preco: 70000 },
];
const encomenda: Encomenda = {
  codigo: "CP-231226-K7QP",
  linhas: [
    { chave: "produto:pastilhas", tipo: "produto", produtoId: "pastilhas", quantidade: 12 },
    { chave: "produto:tubo", tipo: "produto", produtoId: "tubo", quantidade: 1 },
    { chave: "livre:1", tipo: "livre", descricao: "espelho do lado esquerdo", referencia: "87940-0K", quantidade: 1 },
  ],
  entrega: { modo: "domicilio", zona: "Golfe 2, perto do mercado" }, nome: "Ana Paulo", notas: "Só as da frente.\nPreciso até sábado.",
};
const viatura = { ...viaturaVazia, marca: "Toyota", modelo: "Hilux", ano: "2015", motor: "gasóleo" as const, chassi: "AHTFR22G906012345" };
const texto = mensagemEncomenda({ encomenda, viatura, produtos });
const lido = {
  codigo: "CP-231226-K7QP", nome: "Ana Paulo", viatura: "Toyota Hilux 2015, gasóleo", chassi: "AHTFR22G906012345",
  artigos: [
    { nome: "Pastilhas de travão", quantidade: 12, referencia: "DEMO-TRV-01" },
    { nome: "Tubo de água para Suzuki Celerio", quantidade: 1, referencia: "DEMO-ARR-03" },
    { nome: "espelho do lado esquerdo", quantidade: 1, referencia: "87940-0K" },
  ],
  entrega: "Ao domicílio, em Golfe 2, perto do mercado", notas: "Só as da frente.\nPreciso até sábado.",
};

describe("lerPedido", () => {
  test("lê da mensagem tudo o que o cliente mandou", () => {
    expect(lerPedido(texto)).toEqual(lido);
  });
  test("o WhatsApp no computador copia sem asteriscos, com a hora à frente e sem os espaços: lê-se na mesma", () => {
    const copiada = `[14:32, 23/12/2026] +244 923 000 000: ${texto.replaceAll("*", "").replace(/^ +/gm, "").replaceAll("\n", "\r\n")}\r\n`;
    expect(lerPedido(copiada)).toEqual(lido);
  });
  test("uma pergunta sobre uma peça também é um pedido", () => {
    const pergunta = mensagemConsulta({ peca: "Bomba de água", referencia: "25100-2B700", viatura: { ...viatura, chassi: "" }, notas: "Perde água pelo lado da correia" });
    expect(lerPedido(pergunta)).toEqual({
      codigo: "", nome: "", viatura: "Toyota Hilux 2015, gasóleo", chassi: "",
      artigos: [{ nome: "Bomba de água", quantidade: 1, referencia: "25100-2B700" }],
      entrega: "", notas: "Perde água pelo lado da correia",
    });
  });
  test("o que o cliente não disse fica em branco", () => {
    const curta = mensagemEncomenda({ encomenda: { ...encomenda, linhas: [encomenda.linhas[0]!], entrega: { modo: "", zona: "" }, nome: "", notas: "" }, viatura: viaturaVazia, produtos });
    expect(lerPedido(curta)).toMatchObject({ nome: "", viatura: "", chassi: "", entrega: "", notas: "", artigos: [{ quantidade: 12 }] });
    expect(lerPedido(mensagemEncomenda({ encomenda: { ...encomenda, entrega: { modo: "loja", zona: "" } }, viatura, produtos }))?.entrega).toBe("Levanto na loja");
  });
  test("uma conversa qualquer não passa por pedido", () => {
    for (const outra of ["", "Bom dia, têm pneus para Hilux?", "Artigos\n\nViatura", "1. Pastilhas\n   Quantidade: 2"]) expect(lerPedido(outra)).toBeNull();
  });
});

describe("a lista de pedidos da loja", () => {
  const primeiro = juntarPedido([], lido);
  test("um pedido novo entra no topo, por orçamentar", () => {
    const outro = juntarPedido(primeiro.pedidos, { ...lido, codigo: "CP-231226-AAAA", nome: "Rui" });
    expect(primeiro).toMatchObject({ repetido: false, pedido: { id: "CP-231226-K7QP", estado: "orcamentar" } });
    expect(outro.pedidos.map((p) => p.nome)).toEqual(["Rui", "Ana Paulo"]);
  });
  test("colar outra vez o mesmo pedido actualiza-o, sem o repetir nem perder o estado", () => {
    const aEspera = primeiro.pedidos.map((p): Pedido => ({ ...p, estado: "espera" }));
    const r = juntarPedido(aEspera, { ...lido, notas: "Afinal são oito" });
    expect(r.repetido).toBe(true);
    expect(r.pedidos).toHaveLength(1);
    expect(r.pedidos[0]).toMatchObject({ estado: "espera", notas: "Afinal são oito" });
  });
  test("as perguntas não têm número de pedido: só contam como repetidas se disserem o mesmo", () => {
    const pergunta = { ...lido, codigo: "" };
    const uma = juntarPedido(primeiro.pedidos, pergunta);
    const duas = juntarPedido(uma.pedidos, { ...pergunta, notas: "Outra coisa" });
    expect(juntarPedido(duas.pedidos, pergunta).repetido).toBe(true);
    expect(new Set(duas.pedidos.map((p) => p.id)).size).toBe(3);
  });
  test("sabe se um pedido já lá está tal e qual, ou se mudou entretanto", () => {
    expect(jaArrumado([], lido)).toBe(false);
    expect(jaArrumado(primeiro.pedidos, lido)).toBe(true);
    expect(jaArrumado(primeiro.pedidos.map((p) => ({ ...p, estado: "entregue" as const })), lido)).toBe(true);
    expect(jaArrumado(primeiro.pedidos, { ...lido, nome: "Rui" })).toBe(false);
  });
  test("cada estado sabe qual é o passo seguinte e o anterior", () => {
    expect(["orcamentar", "espera", "entregar", "entregue"].map((e) => seguinte(e as Pedido["estado"]))).toEqual(["espera", "entregar", "entregue", null]);
    expect(["orcamentar", "espera", "entregar", "entregue"].map((e) => anterior(e as Pedido["estado"]))).toEqual([null, "orcamentar", "espera", "entregar"]);
  });
  test("arruma por estado, sem esquecer os estados vazios", () => {
    expect(arrumar(primeiro.pedidos).map((g) => [g.id, g.pedidos.length])).toEqual([["orcamentar", 1], ["espera", 0], ["entregar", 0], ["entregue", 0]]);
  });
});

describe("pedidos de exemplo", () => {
  test("são válidos e dizem que são exemplos", () => {
    expect(esquemaPedidos.safeParse(exemplos).success).toBe(true);
    for (const p of exemplos) expect([p.exemplo, p.nome]).toEqual([true, expect.stringMatching(/^Exemplo \d$/)]);
  });
  test("só usam artigos que existem no catálogo, ou peças descritas por palavras", () => {
    const referencias = catalogoDoSite.produtos.map((p) => `${p.nome}|${p.referencia}`);
    const doCatalogo = exemplos.flatMap((p) => p.artigos).filter((a) => a.referencia.startsWith("DEMO"));
    expect(doCatalogo.length).toBeGreaterThan(2);
    expect(doCatalogo.filter((a) => !referencias.includes(`${a.nome}|${a.referencia}`))).toEqual([]);
  });
});
