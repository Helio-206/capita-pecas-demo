"use client";

import { useSyncExternalStore } from "react";

export const SEPARADORES = [{ id: "pedidos", nome: "Pedidos" }, { id: "artigos", nome: "Artigos e preços" }, { id: "loja", nome: "Loja e contactos" }] as const;
export type Separador = (typeof SEPARADORES)[number]["id"];

const ler = (): Separador => SEPARADORES.find((s) => `#${s.id}` === location.hash)?.id ?? "pedidos";
const subscrever = (ouvinte: () => void) => {
  addEventListener("hashchange", ouvinte);
  return () => removeEventListener("hashchange", ouvinte);
};

/** O separador aberto está no endereço: recarregar a página, ou guardar a ligação, volta ao mesmo sítio. */
export const useSeparador = () => useSyncExternalStore(subscrever, ler, (): Separador => "pedidos");

export function abrirSeparador(id: Separador) {
  history.replaceState(null, "", `#${id}`);
  dispatchEvent(new HashChangeEvent("hashchange"));
}
