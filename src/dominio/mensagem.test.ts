import { describe, expect, test } from "vitest";
import { adicionarLivre, adicionarProduto, encomendaVazia } from "./encomenda";
import { ligacaoTelefone, ligacaoWhatsApp, mensagemConsulta, mensagemEncomenda } from "./mensagem";
import { viaturaVazia } from "./viatura";

const produtos = [
  { id: "pastilhas", nome: "Pastilhas de travão", referencia: "DEMO-TRV-02", preco: null },
  { id: "tubo", nome: "Tubo de água para Suzuki Celerio", referencia: "DEMO-ARR-03", preco: 70000 },
];
const encomenda = {
  ...adicionarLivre(adicionarProduto(adicionarProduto(encomendaVazia, "pastilhas", 2), "tubo"), { descricao: "Bomba de direcção", referencia: "44310-0K010" }),
  entrega: { modo: "domicilio" as const, zona: "Golfe 2" }, nome: "Ana Paulo", notas: "Preciso até sábado.", codigo: "CP-231226-7K4M",
};
const viatura = { ...viaturaVazia, marca: "Suzuki", modelo: "Celerio", ano: "2016", motor: "gasolina" as const, chassi: "MA3ETDE1S00123456" };
const texto = mensagemEncomenda({ encomenda, viatura, produtos });

describe("mensagemEncomenda", () => {
  test("a primeira linha avisa que é uma demonstração", () => {
    expect(texto.split("\n")[0]).toBe("*DEMONSTRAÇÃO: isto não é uma encomenda real*");
  });
  test("a mensagem completa sai exactamente assim", () => {
    expect(texto).toBe(
`*DEMONSTRAÇÃO: isto não é uma encomenda real*

Olá, Capita Peças! Gostava de um orçamento.
Pedido CP-231226-7K4M

*Artigos*
1. Pastilhas de travão
   Quantidade: 2
   Referência: DEMO-TRV-02
   Preço: sob consulta
2. Tubo de água para Suzuki Celerio
   Quantidade: 1
   Referência: DEMO-ARR-03
   Preço visto no site: 70.000,00 Kz (confirmar)
3. Bomba de direcção
   Quantidade: 1
   Referência gravada na peça: 44310-0K010
Soma dos preços vistos no site: 70.000,00 Kz, mais 2 artigos por orçamentar

*Viatura*
Suzuki Celerio 2016, gasolina
Chassi: MA3ETDE1S00123456
Confirme, por favor, se as peças servem nesta viatura.

*Entrega*
Ao domicílio, em Golfe 2 (condições e custo a confirmar)

*Nome*
Ana Paulo

*Notas*
Preciso até sábado.`);
  });
  test("o que falta fica escrito como falta, sem inventar", () => {
    const t = mensagemEncomenda({ encomenda: adicionarProduto(encomendaVazia, "pastilhas"), viatura: viaturaVazia, produtos });
    expect(t).toContain("*Viatura*\nPor indicar");
    expect(t).toContain("*Entrega*\nPor combinar");
    expect(t).not.toContain("*Nome*");
    expect(t).not.toContain("*Notas*");
    expect(t).not.toContain("Soma dos preços");
  });
  test("levantar na loja", () => {
    expect(mensagemEncomenda({ encomenda: { ...encomenda, entrega: { modo: "loja", zona: "" } }, viatura, produtos })).toContain("*Entrega*\nLevanto na loja, no Golfe 1");
  });
  test("o que a pessoa escreve não estraga a formatação da mensagem", () => {
    const t = mensagemEncomenda({ encomenda: { ...encomenda, nome: "*Ana*\n\n_Paulo_ ~x~ `y`" }, viatura, produtos });
    expect(t).toContain("*Nome*\nAna Paulo x y\n");
  });
  test("um artigo que já saiu do catálogo não rebenta a mensagem", () => {
    const t = mensagemEncomenda({ encomenda: adicionarProduto(encomendaVazia, "sumiu"), viatura, produtos });
    expect(t).toContain("1. Artigo retirado do catálogo (sumiu)");
  });
});

describe("mensagemConsulta", () => {
  test("pergunta se a peça serve, sem afirmar que serve", () => {
    expect(mensagemConsulta({ peca: "Bomba de água", referencia: "16100-09515", viatura, notas: "" })).toBe(
`*DEMONSTRAÇÃO: isto não é uma encomenda real*

Olá, Capita Peças! Queria confirmar uma peça antes de comprar.

*Peça*
Bomba de água
Referência: 16100-09515

*Viatura*
Suzuki Celerio 2016, gasolina
Chassi: MA3ETDE1S00123456

Têm esta peça? Serve nesta viatura? Qual é o preço?`);
  });
  test("sem viatura nem referência, a mensagem continua a fazer sentido", () => {
    const t = mensagemConsulta({ peca: "Farol esquerdo", referencia: " ", viatura: viaturaVazia, notas: "Partiu num toque." });
    expect(t).toContain("*Peça*\nFarol esquerdo\nPartiu num toque.");
    expect(t).not.toContain("Referência");
    expect(t).toContain("*Viatura*\nPor indicar");
  });
});

describe("ligacaoWhatsApp", () => {
  test("abre a conversa da loja com o texto intacto", () => {
    const url = new URL(ligacaoWhatsApp("244", "939 129 152", texto));
    expect(url.origin + url.pathname).toBe("https://wa.me/244939129152");
    expect(url.searchParams.get("text")).toBe(texto);
  });
});

describe("ligacaoTelefone", () => {
  test("usa o indicativo de Angola", () => {
    expect(ligacaoTelefone("244", "954 409 979")).toBe("tel:+244954409979");
  });
});
