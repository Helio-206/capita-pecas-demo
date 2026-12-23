"use client";

import catalogoPublicado from "#dados/catalogo.json";
import lojaPublicada from "#dados/loja.json";
import type { Catalogo, Loja } from "@/dominio/esquemas";
import { mesmosDados } from "@/dominio/rascunho";
import { armazens, type Rascunho } from "./loja";
import { fecharAviso, mostrarAviso } from "./avisos";

const publicado = { catalogo: catalogoPublicado as Catalogo, loja: lojaPublicada as Loja };
export { publicado };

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
  return definir({ ...actual, catalogo: mesmosDados(novo, publicado.catalogo) ? null : novo }, texto);
}

/** Contactos mudados aqui já não são os que se leram nas páginas públicas: a data dessa consulta deixa de valer. */
export function mudarLoja(loja: Loja, texto: string): boolean {
  const original = mesmosDados({ ...loja, consultadoEm: publicado.loja.consultadoEm }, publicado.loja);
  return definir({ ...armazens.rascunho.obter(), loja: original ? null : { ...loja, consultadoEm: null } }, texto);
}

export const reporTudo = () => definir({ catalogo: null, loja: null }, "Voltou à versão publicada");
