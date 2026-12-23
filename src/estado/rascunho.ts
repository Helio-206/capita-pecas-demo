"use client";

import catalogoPublicado from "#dados/catalogo.json";
import lojaPublicada from "#dados/loja.json";
import type { Catalogo, Loja } from "@/dominio/esquemas";
import { armazens, type Rascunho } from "./loja";
import { fecharAviso, mostrarAviso } from "./avisos";

const publicado = { catalogo: catalogoPublicado as Catalogo, loja: lojaPublicada as Loja };
export { publicado };

const igual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Guarda no navegador. Se não couber, volta ao que estava e explica porquê. */
function definir(novo: Rascunho, texto: string): boolean {
  const anterior = armazens.rascunho.obter();
  if (!armazens.rascunho.definir(novo)) {
    armazens.rascunho.definir(anterior);
    mostrarAviso("Não há espaço neste navegador para guardar. Experimente com menos fotografias.");
    return false;
  }
  mostrarAviso(texto, { texto: "Desfazer", fazer: () => { armazens.rascunho.definir(anterior); fecharAviso(); } });
  return true;
}

export function mudarCatalogo(mudar: (c: Catalogo) => Catalogo, texto: string): boolean {
  const actual = armazens.rascunho.obter();
  const novo = mudar(actual.catalogo ?? publicado.catalogo);
  return definir({ ...actual, catalogo: igual(novo, publicado.catalogo) ? null : novo }, texto);
}

export function mudarLoja(loja: Loja, texto: string): boolean {
  return definir({ ...armazens.rascunho.obter(), loja: igual(loja, publicado.loja) ? null : loja }, texto);
}

export const reporTudo = () => definir({ catalogo: null, loja: null }, "Voltou à versão publicada");
