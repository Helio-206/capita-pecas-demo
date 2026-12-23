"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { exemplosComPreco, validarCatalogo, validarLoja, type ErroDados } from "@/dominio/esquemas";
import { contarAlteracoes } from "@/dominio/rascunho";
import { armazens, useArmazem, useNoNavegador } from "@/estado/loja";
import { mudarCatalogo, mudarLoja, publicado, reporTudo } from "@/estado/rascunho";
import { Icone } from "../Icone";
import { descarregarJson } from "./ficheiros";
import { FormularioLoja } from "./FormularioLoja";
import { ListaArtigos } from "./ListaArtigos";
import { Pedidos } from "./Pedidos";
import { abrirSeparador, SEPARADORES, useSeparador } from "./separador";

const lista = new Intl.ListFormat("pt-PT", { type: "conjunction" });

export function Administracao() {
  const pronto = useNoNavegador();
  const rascunho = useArmazem(armazens.rascunho);
  const separador = useSeparador();
  const [erros, setErros] = useState<ErroDados[] | null>(null);
  const importar = useRef<HTMLInputElement>(null);
  const catalogo = rascunho.catalogo ?? publicado.catalogo;
  const semConfirmar = pronto ? exemplosComPreco(catalogo) : [];
  const alteracoes = contarAlteracoes(publicado.catalogo, catalogo);
  const total = alteracoes.total + (rascunho.loja ? 1 : 0);

  const setas = (e: KeyboardEvent) => {
    const passo = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!passo) return;
    const { id } = SEPARADORES.at((SEPARADORES.findIndex((s) => s.id === separador) + passo) % SEPARADORES.length)!;
    abrirSeparador(id);
    document.getElementById(`separador-${id}`)?.focus();
  };

  /** Os dois ficheiros entram pelo mesmo sítio: um traz os artigos, o outro os contactos. */
  async function receber(ficheiro: File | undefined) {
    if (!ficheiro) return;
    setErros(null);
    let dados: unknown;
    try {
      dados = JSON.parse(await ficheiro.text());
    } catch {
      setErros([{ onde: "Ficheiro", mensagem: "Não se consegue ler. Use o ficheiro tal como saiu do botão Exportar desta página." }]);
      return;
    }
    if (dados && typeof dados === "object" && "telefones" in dados) {
      const r = validarLoja(dados);
      if (!r.ok) setErros(r.erros);
      else if (mudarLoja(r.dados, "Contactos importados neste navegador")) abrirSeparador("loja");
      return;
    }
    const r = validarCatalogo(dados);
    if (!r.ok) setErros(r.erros);
    else if (mudarCatalogo(() => r.dados, `Catálogo importado: ${r.dados.produtos.length} artigos`)) abrirSeparador("artigos");
  }
  const pedirFicheiro = () => importar.current?.click();

  return (
    <div className="margens pt-6 pb-24 md:pt-10">
      <h1 className="titulo text-[2.5rem] md:text-[3.75rem]">Administração</h1>
      <p className="mt-3 max-w-[60ch] text-[1.0625rem] md:text-[1.1875rem]">É aqui que a loja arruma os pedidos e muda artigos, preços e contactos. Nesta demonstração fica tudo só neste navegador, ninguém mais vê.</p>

      <div role="tablist" aria-label="Lado da loja" onKeyDown={setas} className="mt-7 grid grid-cols-3 border-b border-linha sm:flex sm:gap-1 md:mt-9">
        {SEPARADORES.map((s) => (
          <button key={s.id} id={`separador-${s.id}`} type="button" role="tab" aria-selected={separador === s.id} aria-controls={`painel-${s.id}`} tabIndex={separador === s.id ? 0 : -1} onClick={() => abrirSeparador(s.id)} className="relative min-h-13 px-1.5 py-2 leading-tight font-semibold text-tinta-2 hover:text-tinta aria-selected:text-tinta sm:px-4 sm:text-[1.0625rem]">
            {s.nome}
            {separador === s.id && <span aria-hidden="true" className="dente absolute top-0 left-1/2 -translate-x-1/2" />}
          </button>
        ))}
      </div>

      {separador !== "pedidos" && (
        <div className="mt-4 flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p role="status" className="algarismos font-semibold">{!pronto || total === 0 ? "Igual à versão publicada" : `${total} ${total === 1 ? "alteração" : "alterações"} neste navegador`}</p>
          {pronto && total > 0 && <button type="button" onClick={() => reporTudo()} className="botao botao-contorno min-h-11 px-4"><Icone nome="repor" className="size-5" />Repor tudo</button>}
        </div>
      )}
      <input ref={importar} type="file" accept="application/json,.json" hidden data-testid="importar" onChange={(e) => { void receber(e.target.files?.[0]); e.target.value = ""; }} />
      {erros && (
        <div role="alert" className="mt-4 rounded-peca bg-rosa p-4">
          <p className="font-bold text-vermelho-2">O ficheiro não foi importado. Ficou tudo como estava.</p>
          <ul className="mt-2 list-disc pl-5">
            {erros.slice(0, 6).map((e, i) => <li key={i}><strong className="font-semibold">{e.onde}:</strong> {e.mensagem}</li>)}
          </ul>
          {erros.length > 6 && <p className="mt-2">E mais {erros.length - 6} problemas.</p>}
        </div>
      )}

      <div id="painel-pedidos" role="tabpanel" aria-labelledby="separador-pedidos" hidden={separador !== "pedidos"} className="pt-6">
        <Pedidos />
      </div>

      <div id="painel-artigos" role="tabpanel" aria-labelledby="separador-artigos" hidden={separador !== "artigos"} className="pt-4">
        <ListaArtigos catalogo={catalogo} pronto={pronto} />
        <section aria-labelledby="publicar" className="mt-12 grid grid-cols-1 gap-6 rounded-painel bg-branco p-5 md:grid-cols-[1fr_auto] md:items-center md:p-8">
          <div>
            <h2 id="publicar" className="titulo text-[1.625rem]">Publicar para toda a gente</h2>
            <p className="mt-2 max-w-[62ch]">Quando estiver tudo certo, exporte o catálogo e envie o ficheiro a quem trata do site. Os dados são conferidos um a um antes de o site mudar.</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button type="button" className="botao botao-tinta" onClick={() => descarregarJson("catalogo.json", catalogo)}><Icone nome="exportar" className="size-5" />Exportar catálogo</button>
            <button type="button" className="botao botao-contorno" onClick={pedirFicheiro}><Icone nome="importar" className="size-5" />Importar</button>
          </div>
          {semConfirmar.length > 0 && (
            <div className="rounded-peca bg-bancada p-4 md:col-span-2">
              <p className="font-semibold">{semConfirmar.length === 1 ? "1 artigo tem preço mas ainda está como exemplo" : `${semConfirmar.length} artigos têm preço mas ainda estão como exemplo`}: {lista.format(semConfirmar.map((p) => p.nome))}.</p>
              <p className="mt-1 max-w-[68ch]">Se o preço é mesmo da loja, toque em <strong className="font-semibold">Editar</strong> e escolha “É um artigo da loja”. Sem isso o site não se publica, para nenhum preço inventado passar por verdadeiro.</p>
            </div>
          )}
        </section>
      </div>

      <div id="painel-loja" role="tabpanel" aria-labelledby="separador-loja" hidden={separador !== "loja"} className="pt-4">
        {pronto && <FormularioLoja loja={rascunho.loja ?? publicado.loja} aoImportar={pedirFicheiro} />}
      </div>
    </div>
  );
}
