"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { validarCatalogo, type ErroDados } from "@/dominio/esquemas";
import { contarAlteracoes } from "@/dominio/rascunho";
import { armazens, useArmazem, useNoNavegador } from "@/estado/loja";
import { mudarCatalogo, publicado, reporTudo } from "@/estado/rascunho";
import { Icone } from "../Icone";
import { descarregarJson } from "./ficheiros";
import { FormularioLoja } from "./FormularioLoja";
import { ListaArtigos } from "./ListaArtigos";

const SEPARADORES = [{ id: "artigos", nome: "Artigos e preços" }, { id: "loja", nome: "Loja e contactos" }] as const;

export function Administracao() {
  const pronto = useNoNavegador();
  const rascunho = useArmazem(armazens.rascunho);
  const [separador, setSeparador] = useState<(typeof SEPARADORES)[number]["id"]>("artigos");
  const [erros, setErros] = useState<ErroDados[] | null>(null);
  const importar = useRef<HTMLInputElement>(null);
  const catalogo = rascunho.catalogo ?? publicado.catalogo;
  const alteracoes = contarAlteracoes(publicado.catalogo, catalogo);
  const total = alteracoes.total + (rascunho.loja ? 1 : 0);

  const setas = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const outro = SEPARADORES.find((s) => s.id !== separador)!;
    setSeparador(outro.id);
    document.getElementById(`separador-${outro.id}`)?.focus();
  };

  async function receber(ficheiro: File | undefined) {
    if (!ficheiro) return;
    setErros(null);
    let dados: unknown;
    try {
      dados = JSON.parse(await ficheiro.text());
    } catch {
      setErros([{ onde: "Ficheiro", mensagem: "Não é um ficheiro JSON válido. Use o ficheiro catalogo.json exportado nesta página." }]);
      return;
    }
    const r = validarCatalogo(dados);
    if (!r.ok) { setErros(r.erros); return; }
    mudarCatalogo(() => r.dados, `Catálogo importado: ${r.dados.produtos.length} artigos`);
  }

  return (
    <div className="margens pt-6 pb-24 md:pt-10">
      <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[1.4fr_1fr] lg:items-end">
        <div>
          <h1 className="titulo text-[2.5rem] md:text-[3.75rem]">Administração</h1>
          <p className="mt-3 max-w-[60ch] text-[1.0625rem] md:text-[1.1875rem]">Mude um preço e abra o catálogo: já lá está. Nesta demonstração as alterações ficam só neste navegador, ninguém mais as vê.</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 lg:justify-end">
          <p role="status" className="algarismos font-semibold">{!pronto || total === 0 ? "Igual à versão publicada" : `${total} ${total === 1 ? "alteração" : "alterações"} neste navegador`}</p>
          {pronto && total > 0 && <button type="button" onClick={() => reporTudo()} className="botao botao-contorno min-h-11 px-4"><Icone nome="repor" className="size-5" />Repor tudo</button>}
        </div>
      </div>

      <div role="tablist" aria-label="O que quer mudar" onKeyDown={setas} className="mt-8 flex gap-1 border-b border-linha">
        {SEPARADORES.map((s) => (
          <button key={s.id} id={`separador-${s.id}`} type="button" role="tab" aria-selected={separador === s.id} aria-controls={`painel-${s.id}`} tabIndex={separador === s.id ? 0 : -1} onClick={() => setSeparador(s.id)} className="relative min-h-13 px-4 text-[1.0625rem] font-semibold text-tinta-2 hover:text-tinta aria-selected:text-tinta">
            {s.nome}
            {separador === s.id && <span aria-hidden="true" className="dente absolute top-0 left-1/2 -translate-x-1/2" />}
          </button>
        ))}
      </div>

      <div id="painel-artigos" role="tabpanel" aria-labelledby="separador-artigos" hidden={separador !== "artigos"} className="pt-6">
        <ListaArtigos catalogo={catalogo} pronto={pronto} />
        <div className="mt-12 grid gap-6 rounded-painel bg-branco p-5 md:grid-cols-[1fr_auto] md:items-center md:p-8">
          <div>
            <h2 className="titulo text-[1.625rem]">Publicar para toda a gente</h2>
            <p className="mt-2 max-w-[62ch]">Exporte o catálogo e ponha o ficheiro no lugar de <strong className="font-semibold">dados/catalogo.json</strong>. O site valida os dados e publica-se sozinho. Não há base de dados nem mensalidade de servidor.</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button type="button" className="botao botao-tinta" onClick={() => descarregarJson("catalogo.json", catalogo)}><Icone nome="exportar" className="size-5" />Exportar catálogo</button>
            <button type="button" className="botao botao-contorno" onClick={() => importar.current?.click()}><Icone nome="importar" className="size-5" />Importar</button>
            <input ref={importar} type="file" accept="application/json,.json" hidden data-testid="importar" onChange={(e) => { void receber(e.target.files?.[0]); e.target.value = ""; }} />
          </div>
          {erros && (
            <div role="alert" className="rounded-peca bg-rosa p-4 md:col-span-2">
              <p className="font-bold text-vermelho-2">O ficheiro não foi importado. O catálogo ficou como estava.</p>
              <ul className="mt-2 list-disc pl-5">
                {erros.slice(0, 6).map((e, i) => <li key={i}><strong className="font-semibold">{e.onde}:</strong> {e.mensagem}</li>)}
              </ul>
              {erros.length > 6 && <p className="mt-2">E mais {erros.length - 6} problemas.</p>}
            </div>
          )}
        </div>
      </div>

      <div id="painel-loja" role="tabpanel" aria-labelledby="separador-loja" hidden={separador !== "loja"} className="pt-6">
        {pronto && <FormularioLoja key={JSON.stringify(rascunho.loja)} loja={rascunho.loja ?? publicado.loja} />}
      </div>
    </div>
  );
}
