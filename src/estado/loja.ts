"use client";

import { useSyncExternalStore } from "react";
import * as z from "zod/mini";
import catalogoBase from "#dados/catalogo.json";
import lojaBase from "#dados/loja.json";
import pedidosDeExemplo from "#dados/pedidos-exemplo.json";
import { encomendaVazia, esquemaEncomenda } from "@/dominio/encomenda";
import { esquemaCatalogo, esquemaLoja, type Catalogo, type Loja, type Produto } from "@/dominio/esquemas";
import { esquemaPedidos, type Pedido } from "@/dominio/pedido";
import { esquemaViatura, viaturaVazia } from "@/dominio/viatura";
import { criarArmazem, type Armazem } from "./armazem";

const memoria = () => window.localStorage;
const PREFIXO = "capita-demo:";

const esquemaRascunho = z.object({ catalogo: z.nullable(esquemaCatalogo), loja: z.nullable(esquemaLoja) });
export type Rascunho = z.infer<typeof esquemaRascunho>;

const esquemaPergunta = z.object({ peca: z.string(), produtoId: z.nullable(z.string()), referencia: z.string(), notas: z.string() });
export const perguntaVazia: z.infer<typeof esquemaPergunta> = { peca: "", produtoId: null, referencia: "", notas: "" };

export const armazens = {
  encomenda: criarArmazem({ chave: `${PREFIXO}encomenda`, esquema: esquemaEncomenda, inicial: encomendaVazia, memoria }),
  viatura: criarArmazem({ chave: `${PREFIXO}viatura`, esquema: esquemaViatura, inicial: viaturaVazia, memoria }),
  /** A pergunta que se está a escrever no assistente. Dura enquanto o separador estiver aberto. */
  pergunta: criarArmazem({ chave: `${PREFIXO}pergunta`, esquema: esquemaPergunta, inicial: perguntaVazia, memoria: () => window.sessionStorage }),
  /** Os pedidos do lado da loja. Também só neste navegador. */
  pedidos: criarArmazem<Pedido[]>({ chave: `${PREFIXO}pedidos`, esquema: esquemaPedidos, inicial: pedidosDeExemplo as Pedido[], memoria }),
  /** Alterações feitas em /administracao. Ficam só neste navegador. */
  rascunho: criarArmazem<Rascunho>({ chave: `${PREFIXO}rascunho`, esquema: esquemaRascunho, inicial: { catalogo: null, loja: null }, memoria }),
};

if (typeof window !== "undefined") {
  // Dois separadores abertos mostram sempre a mesma encomenda.
  window.addEventListener("storage", (e) => {
    for (const [nome, armazem] of Object.entries(armazens)) if (e.key === null || e.key === PREFIXO + nome) armazem.sincronizar();
  });
}

export function useArmazem<T>(armazem: Armazem<T>): T {
  return useSyncExternalStore(armazem.subscrever, armazem.obter, armazem.obterServidor);
}

export const useEncomenda = () => useArmazem(armazens.encomenda);
export const useViatura = () => useArmazem(armazens.viatura);

const base = { catalogo: catalogoBase as Catalogo, loja: lojaBase as Loja };

/** O catálogo publicado, ou o rascunho deste navegador se houver alterações locais. */
export const useCatalogo = (): Catalogo => useArmazem(armazens.rascunho).catalogo ?? base.catalogo;
export const useLoja = (): Loja => useArmazem(armazens.rascunho).loja ?? base.loja;
export const useProduto = (id: string): Produto | undefined => useCatalogo().produtos.find((p) => p.id === id);

const semSubscricao = () => () => {};
/** false enquanto a página é a que veio do servidor; true quando já corre no telemóvel. */
export const useNoNavegador = () => useSyncExternalStore(semSubscricao, () => true, () => false);
