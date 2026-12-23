"use client";

import * as encomenda from "@/dominio/encomenda";
import { armazens } from "./loja";
import { fecharAviso, mostrarAviso } from "./avisos";

const { encomenda: armazem } = armazens;

function guardar(mudar: (e: encomenda.Encomenda) => encomenda.Encomenda) {
  const gravou = armazem.definir((e) => {
    const nova = mudar(e);
    return nova.linhas.length && !nova.codigo ? { ...nova, codigo: encomenda.codigoPedido(new Date()) } : nova;
  });
  if (!gravou) mostrarAviso("Este navegador não deixou guardar a encomenda. Não feche a página antes de enviar.");
}

export function adicionar(produtoId: string, unidades = 1) {
  guardar((e) => encomenda.adicionarProduto(e, produtoId, unidades));
}

export function adicionarPecaLivre(peca: { descricao: string; referencia: string }) {
  guardar((e) => encomenda.adicionarLivre(e, peca));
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
