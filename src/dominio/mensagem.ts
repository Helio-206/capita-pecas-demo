import { somaConhecida, textoSoma, type Encomenda, type Linha } from "./encomenda";
import type { Produto } from "./esquemas";
import { formatarKwanzas } from "./preco";
import { textoViatura, type Viatura } from "./viatura";

type ProdutoNaMensagem = Pick<Produto, "id" | "nome" | "referencia" | "preco">;

/** Tira os sinais que o WhatsApp usa para formatar (*, _, ~, `) e as mudanças de linha. */
const numaLinha = (texto: string) => texto.replace(/[*_~`]/g, "").replace(/\s+/g, " ").trim();
const variasLinhas = (texto: string) => texto.replace(/[*_~`]/g, "").replace(/\n{2,}/g, "\n").trim();

function textoLinha(linha: Linha, numero: number, produtos: ProdutoNaMensagem[]): string {
  const quantidade = `   Quantidade: ${linha.quantidade}`;
  if (linha.tipo === "livre") {
    return [`${numero}. ${numaLinha(linha.descricao)}`, quantidade, linha.referencia && `   Referência gravada na peça: ${numaLinha(linha.referencia)}`].filter(Boolean).join("\n");
  }
  const produto = produtos.find((p) => p.id === linha.produtoId);
  if (!produto) return `${numero}. Artigo retirado do catálogo (${linha.produtoId})\n${quantidade}`;
  const preco = produto.preco === null ? "Preço: sob consulta" : `Preço visto no site: ${formatarKwanzas(produto.preco)} (confirmar)`;
  return [`${numero}. ${numaLinha(produto.nome)}`, quantidade, `   Referência: ${produto.referencia}`, `   ${preco}`].join("\n");
}

const AVISO = "*DEMONSTRAÇÃO: isto não é uma encomenda real*";

function blocoViatura(viatura: Viatura, pedido = ""): string {
  const nome = numaLinha(textoViatura(viatura));
  if (!nome) return "*Viatura*\nPor indicar";
  return ["*Viatura*", nome, viatura.chassi && `Chassi: ${numaLinha(viatura.chassi)}`, pedido].filter(Boolean).join("\n");
}

export function mensagemConsulta({ peca, referencia, viatura, notas }: { peca: string; referencia: string; viatura: Viatura; notas: string }): string {
  const ref = numaLinha(referencia);
  return [
    AVISO,
    "Olá, Capita Peças! Queria confirmar uma peça antes de comprar.",
    ["*Peça*", numaLinha(peca), ref && `Referência: ${ref}`, variasLinhas(notas)].filter(Boolean).join("\n"),
    blocoViatura(viatura),
    "Têm esta peça? Serve nesta viatura? Qual é o preço?",
  ].join("\n\n");
}

export function mensagemEncomenda({ encomenda, viatura, produtos }: { encomenda: Encomenda; viatura: Viatura; produtos: ProdutoNaMensagem[] }): string {
  const { entrega } = encomenda;
  const zona = numaLinha(entrega.zona);
  const soma = somaConhecida(encomenda, produtos);
  const blocos = [
    AVISO,
    ["Olá, Capita Peças! Gostava de um orçamento.", encomenda.codigo && `Pedido ${encomenda.codigo}`].filter(Boolean).join("\n"),
    ["*Artigos*", ...encomenda.linhas.map((l, i) => textoLinha(l, i + 1, produtos)), soma && `Soma dos preços vistos no site: ${textoSoma(soma)}`].filter(Boolean).join("\n"),
    blocoViatura(viatura, "Confirme, por favor, se as peças servem nesta viatura."),
    `*Entrega*\n${entrega.modo === "loja" ? "Levanto na loja, no Golfe 1" : entrega.modo === "domicilio" ? `Ao domicílio${zona ? `, em ${zona}` : ""} (condições e custo a confirmar)` : "Por combinar"}`,
    numaLinha(encomenda.nome) && `*Nome*\n${numaLinha(encomenda.nome)}`,
    variasLinhas(encomenda.notas) && `*Notas*\n${variasLinhas(encomenda.notas)}`,
  ];
  return blocos.filter(Boolean).join("\n\n");
}

const soAlgarismos = (numero: string) => numero.replace(/\D/g, "");

export function ligacaoWhatsApp(indicativo: string, numero: string, texto: string): string {
  return `https://wa.me/${indicativo}${soAlgarismos(numero)}?text=${encodeURIComponent(texto)}`;
}

export function ligacaoTelefone(indicativo: string, numero: string): string {
  return `tel:+${indicativo}${soAlgarismos(numero)}`;
}
