import * as z from "zod/mini";

/** O caminho de um pedido dentro da loja. `feito` é o que acabou de acontecer para ele avançar. */
export const ESTADOS = [
  { id: "orcamentar", nome: "Por orçamentar", feito: "Orçamento enviado" },
  { id: "espera", nome: "À espera do cliente", feito: "Cliente aceitou" },
  { id: "entregar", nome: "Por entregar", feito: "Entregue" },
  { id: "entregue", nome: "Entregues", feito: "" },
] as const;

const curto = z.string().check(z.maxLength(600));
const esquemaPedido = z.object({
  id: curto,
  estado: z.enum(["orcamentar", "espera", "entregar", "entregue"]),
  exemplo: z.optional(z.boolean()),
  codigo: curto, nome: curto, viatura: curto, chassi: curto,
  artigos: z.array(z.object({ nome: curto, quantidade: z.int(), referencia: curto })).check(z.minLength(1), z.maxLength(80)),
  entrega: curto, notas: curto,
});
export const esquemaPedidos = z.array(esquemaPedido).check(z.maxLength(500));
export type Pedido = z.infer<typeof esquemaPedido>;
export type EstadoPedido = Pedido["estado"];
export type PedidoLido = Omit<Pedido, "id" | "estado" | "exemplo">;

const TITULOS = ["Artigos", "Peça", "Viatura", "Entrega", "Nome", "Notas"];
const depoisDe = (inicio: string, linhas: string[]) => linhas.find((l) => l.startsWith(inicio))?.slice(inicio.length).trim() ?? "";

/** Lê a mensagem escrita por mensagemEncomenda ou mensagemConsulta, mesmo copiada do WhatsApp sem negritos nem espaços. */
export function lerPedido(texto: string): PedidoLido | null {
  const partes = new Map<string, string[]>();
  for (const bloco of texto.replace(/\r/g, "").split(/\n\s*\n/)) {
    const [titulo = "", ...linhas] = bloco.split("\n").map((l) => l.trim()).filter(Boolean);
    const nome = titulo.replace(/^\*|\*$/g, "");
    if (TITULOS.includes(nome) && !partes.has(nome)) partes.set(nome, linhas);
  }
  const parte = (nome: string) => partes.get(nome) ?? [];

  const artigos: PedidoLido["artigos"] = [];
  for (const linha of parte("Artigos")) {
    const nome = /^\d+\. (.+)$/.exec(linha)?.[1];
    const actual = artigos.at(-1);
    if (nome) artigos.push({ nome, quantidade: 1, referencia: "" });
    else if (actual && /^Quantidade: \d+$/.test(linha)) actual.quantidade = Number(linha.slice(12));
    else if (actual && /^Referência( gravada na peça)?: /.test(linha)) actual.referencia = linha.replace(/^[^:]+: /, "");
  }
  // Uma pergunta traz uma só peça: o nome, a referência e o que se passa com a viatura.
  const [peca, ...resto] = parte("Peça");
  if (peca) artigos.push({ nome: peca, quantidade: 1, referencia: depoisDe("Referência: ", resto) });
  if (!artigos.length) return null;

  const [viatura = ""] = parte("Viatura");
  const [entrega = ""] = parte("Entrega");
  return {
    codigo: /Pedido (CP-\d{6}-[0-9A-Z]{4})/.exec(texto)?.[1] ?? "",
    nome: parte("Nome")[0] ?? "",
    viatura: viatura === "Por indicar" ? "" : viatura,
    chassi: depoisDe("Chassi: ", parte("Viatura")),
    artigos,
    entrega: entrega === "Por combinar" ? "" : entrega.replace(/ \(condições e custo a confirmar\)$/, ""),
    notas: [...resto.filter((l) => !l.startsWith("Referência: ")), ...parte("Notas")].join("\n"),
  };
}

const conteudo = ({ codigo, nome, viatura, chassi, artigos, entrega, notas }: PedidoLido) => JSON.stringify([codigo, nome, viatura, chassi, artigos, entrega, notas]);

/** O pedido já lá está, sem nada mudado. O estado não conta: é a loja que o muda. */
export const jaArrumado = (pedidos: Pedido[], lido: PedidoLido) => pedidos.some((p) => conteudo(p) === conteudo(lido));

/** Põe um pedido no topo da lista. O mesmo pedido, colado outra vez, actualiza o que lá está. */
export function juntarPedido(pedidos: Pedido[], lido: PedidoLido): { pedidos: Pedido[]; pedido: Pedido; repetido: boolean } {
  const antes = pedidos.find((p) => (lido.codigo ? p.codigo === lido.codigo : conteudo(p) === conteudo(lido)));
  if (antes) {
    const pedido = { ...antes, ...lido };
    return { pedidos: pedidos.map((p) => (p === antes ? pedido : p)), pedido, repetido: true };
  }
  let n = 1;
  while (pedidos.some((p) => p.id === `pergunta-${n}`)) n++;
  const pedido: Pedido = { id: lido.codigo || `pergunta-${n}`, estado: "orcamentar", ...lido };
  return { pedidos: [pedido, ...pedidos], pedido, repetido: false };
}

const lugar = (estado: EstadoPedido) => ESTADOS.findIndex((e) => e.id === estado);
export const seguinte = (estado: EstadoPedido): EstadoPedido | null => ESTADOS[lugar(estado) + 1]?.id ?? null;
export const anterior = (estado: EstadoPedido): EstadoPedido | null => ESTADOS[lugar(estado) - 1]?.id ?? null;

export const arrumar = (pedidos: Pedido[]) => ESTADOS.map((e) => ({ ...e, pedidos: pedidos.filter((p) => p.estado === e.id) }));
