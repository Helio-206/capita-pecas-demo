"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { addTransitionType, startTransition, useCallback, useMemo, useOptimistic } from "react";
import { lerFiltros, type Filtros } from "@/dominio/catalogo";
import { useCatalogo, useNoNavegador } from "@/estado/loja";
import { ficheiro } from "@/caminho";
import { enderecoCatalogo, VistaCatalogo } from "./VistaCatalogo";

export function CatalogoInteractivo() {
  const caminho = usePathname();
  const params = useSearchParams();
  const { categorias } = useCatalogo();
  // Na primeira volta tem de sair igual ao HTML, que foi feito sem filtros: assim os botões que já lá estão são aproveitados.
  const pronto = useNoNavegador();
  const doEndereco = useMemo(() => {
    const p = new URLSearchParams(pronto ? params : undefined);
    const categoria = /^\/catalogo\/([^/]+)/.exec(caminho)?.[1];
    if (categoria) p.set("categoria", categoria);
    return lerFiltros(p, categorias);
  }, [caminho, params, pronto, categorias]);
  // O campo responde logo a cada letra; o endereço acompanha a seguir.
  const [filtros, setFiltros] = useOptimistic(doEndereco);

  const aoMudar = useCallback((f: Filtros, modo: "escolha" | "escrita") => {
    startTransition(() => {
      if (modo === "escolha") addTransitionType("filtro");
      setFiltros(f);
      const destino = ficheiro(enderecoCatalogo(f));
      if (modo === "escrita") window.history.replaceState(null, "", destino);
      else window.history.pushState(null, "", destino);
    });
  }, [setFiltros]);

  return <VistaCatalogo filtros={filtros} aoMudar={aoMudar} />;
}
