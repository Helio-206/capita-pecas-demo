"use client";

import { useSyncExternalStore } from "react";

export type Aviso = { id: number; texto: string; accao?: { texto: string; fazer: () => void } };

let actual: Aviso | null = null;
let contador = 0;
let temporizador: ReturnType<typeof setTimeout> | undefined;
const ouvintes = new Set<() => void>();
const avisar = () => ouvintes.forEach((o) => o());

export function fecharAviso() {
  clearTimeout(temporizador);
  actual = null;
  avisar();
}

/** Mostra uma mensagem curta. Com acção (por exemplo "Repor") fica mais tempo no ecrã. */
export function mostrarAviso(texto: string, accao?: Aviso["accao"]) {
  clearTimeout(temporizador);
  actual = { id: ++contador, texto, accao };
  temporizador = setTimeout(fecharAviso, accao ? 7000 : 3200);
  avisar();
}

export const useAviso = () =>
  useSyncExternalStore((o) => { ouvintes.add(o); return () => ouvintes.delete(o); }, () => actual, () => null);
