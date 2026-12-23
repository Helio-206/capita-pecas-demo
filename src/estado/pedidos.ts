"use client";

import { ESTADOS, juntarPedido, lerPedido, type EstadoPedido, type Pedido } from "@/dominio/pedido";
import { armazens } from "./loja";
import { fecharAviso, mostrarAviso } from "./avisos";

const { pedidos: armazem } = armazens;

function definir(novos: Pedido[], texto: string) {
  const antes = armazem.obter();
  if (!armazem.definir(novos)) {
    armazem.definir(antes);
    mostrarAviso("Não há espaço neste navegador para guardar mais pedidos. Retire os que já foram entregues.");
    return;
  }
  mostrarAviso(texto, { texto: "Desfazer", fazer: () => { armazem.definir(antes); fecharAviso(); } });
}

export const nomeDoPedido = (p: Pedido) => p.nome || p.viatura || "Pedido sem nome";

/** Lê uma mensagem do WhatsApp e arruma-a. Devolve null quando o texto não é um pedido. */
export function arrumarPedido(texto: string): Pedido | null {
  const lido = lerPedido(texto);
  if (!lido) return null;
  const { pedidos, pedido, repetido } = juntarPedido(armazem.obter(), lido);
  definir(pedidos, repetido ? `${nomeDoPedido(pedido)}: já cá estava, ficou actualizado` : `${nomeDoPedido(pedido)}: pedido arrumado`);
  return pedido;
}

export function passarPara(pedido: Pedido, estado: EstadoPedido) {
  const { nome } = ESTADOS.find((e) => e.id === estado)!;
  definir(armazem.obter().map((p) => (p.id === pedido.id ? { ...p, estado } : p)), `${nomeDoPedido(pedido)}: ${nome.toLowerCase()}`);
}

export const retirarPedido = (pedido: Pedido) => definir(armazem.obter().filter((p) => p.id !== pedido.id), `${nomeDoPedido(pedido)}: pedido retirado`);
export const retirarExemplos = () => definir(armazem.obter().filter((p) => !p.exemplo), "Exemplos retirados");
