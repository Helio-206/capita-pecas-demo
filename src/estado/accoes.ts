"use client";

import * as encomenda from "@/dominio/encomenda";
import type { Produto } from "@/dominio/esquemas";
import { armazens } from "./loja";
import { anunciar, fecharAviso, mostrarAviso } from "./avisos";

const { encomenda: armazem } = armazens;

function guardar(mudar: (e: encomenda.Encomenda) => encomenda.Encomenda) {
  const gravou = armazem.definir((e) => {
    const nova = mudar(e);
    return nova.linhas.length && !nova.codigo ? { ...nova, codigo: encomenda.codigoPedido(new Date()) } : nova;
  });
  if (!gravou) mostrarAviso("Este navegador não deixou guardar a encomenda. Não feche a página antes de enviar.");
}

/** Falso, e com explicação, quando a encomenda já não leva mais linhas. */
function cabe(produtoId?: string): boolean {
  if (!encomenda.semLugar(armazem.obter(), produtoId)) return true;
  mostrarAviso(`Uma encomenda leva até ${encomenda.LINHAS_MAXIMAS} artigos diferentes. Envie esta e comece outra.`);
  return false;
}

type Artigo = Pick<Produto, "id" | "nome">;
const unidades = (chave: string) => armazem.obter().linhas.find((l) => l.chave === chave)?.quantidade ?? 0;

/** Junta uma unidade. Quem não vê o contador ouve quantas ficaram. */
export function adicionar({ id, nome }: Artigo) {
  if (!cabe(id)) return;
  guardar((e) => encomenda.adicionarProduto(e, id));
  anunciar(`${nome}: ${unidades(`produto:${id}`)} na encomenda`);
}

/** Para os sítios que só têm o sinal mais: o aviso deixa voltar atrás num toque sem querer. */
export function adicionarComDesfazer({ id, nome }: Artigo) {
  if (!cabe(id)) return;
  const chave = `produto:${id}`;
  const antes = unidades(chave);
  guardar((e) => encomenda.adicionarProduto(e, id));
  mostrarAviso(`${nome}: ${unidades(chave)} na encomenda`, {
    texto: "Desfazer",
    fazer: () => { guardar((e) => (antes ? encomenda.alterarQuantidade(e, chave, antes) : encomenda.remover(e, chave).encomenda)); fecharAviso(); },
  });
}

export function adicionarPecaLivre(peca: { descricao: string; referencia: string }) {
  if (!cabe()) return;
  guardar((e) => encomenda.adicionarLivre(e, peca));
  anunciar(`${peca.descricao.trim()}: junta à encomenda`);
}

export function mudarQuantidade(chave: string, quantidade: number) {
  guardar((e) => encomenda.alterarQuantidade(e, chave, quantidade));
}

export function retirar(chave: string, nome: string) {
  const { encomenda: nova, removida } = encomenda.remover(armazem.obter(), chave);
  if (!removida) return;
  guardar(() => nova);
  mostrarAviso(`${nome}: retirado da encomenda`, { texto: "Repor", fazer: () => { guardar((e) => encomenda.repor(e, removida)); fecharAviso(); } });
}

export function alterarDados(dados: Partial<Pick<encomenda.Encomenda, "entrega" | "nome" | "notas">>) {
  guardar((e) => ({ ...e, ...dados }));
}

/** Começa uma encomenda nova. O nome fica, para não o pedir outra vez. */
export function limparEncomenda() {
  const anterior = armazem.obter();
  armazem.definir({ ...encomenda.encomendaVazia, nome: anterior.nome });
  mostrarAviso("Encomenda limpa", { texto: "Repor", fazer: () => { armazem.definir(anterior); fecharAviso(); } });
}
