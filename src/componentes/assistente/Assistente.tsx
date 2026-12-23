"use client";

import Link from "next/link";
import { useDeferredValue, useId, useMemo } from "react";
import { filtrosVazios, procurar } from "@/dominio/catalogo";
import { avaliarCompatibilidade } from "@/dominio/compatibilidade";
import { ligacaoWhatsApp, mensagemConsulta } from "@/dominio/mensagem";
import { nomeViatura, viaturaCompleta } from "@/dominio/viatura";
import { adicionar, adicionarPecaLivre } from "@/estado/accoes";
import { armazens, perguntaVazia, useArmazem, useCatalogo, useEncomenda, useLoja, useNoNavegador, useViatura } from "@/estado/loja";
import { Campo } from "../Campo";
import { primeiraLigacao, ultimoBotao, useFocoNaTroca } from "../foco";
import { Icone } from "../Icone";
import { ImagemPeca } from "../ImagemPeca";
import { BalaoMensagem } from "../loja/BalaoMensagem";
import { Passo } from "../Passo";
import { FormularioViatura, LimparViatura } from "../viatura/FormularioViatura";

const MAXIMO = 4;

/** Junta viatura, peça e referência numa pergunta clara ao vendedor. Nunca diz que uma peça serve. */
export function Assistente() {
  const id = useId();
  const pronto = useNoNavegador();
  const catalogo = useCatalogo();
  const loja = useLoja();
  const viatura = useViatura();
  const { linhas } = useEncomenda();
  const { peca, produtoId, referencia, notas } = useArmazem(armazens.pergunta);
  const mudar = (novo: Partial<typeof perguntaVazia>) => armazens.pergunta.definir((p) => ({ ...p, ...novo }));

  const adiada = useDeferredValue(peca);
  const parecidas = useMemo(() => (adiada.trim().length < 2 ? [] : procurar(catalogo, { ...filtrosVazios, q: adiada }).produtos.slice(0, MAXIMO)), [catalogo, adiada]);
  const produto = catalogo.produtos.find((p) => p.id === produtoId);
  const lista = produto && !parecidas.includes(produto) ? [produto, ...parecidas.slice(0, MAXIMO - 1)] : parecidas;

  const temViatura = pronto && viaturaCompleta(viatura);
  const temPeca = peca.trim().length >= 2 || referencia.trim().length >= 3;
  const pronta = temViatura && temPeca;

  const nomeDaPeca = produto?.nome ?? (peca.trim() || (referencia.trim() ? "Peça com a referência indicada" : ""));
  const whatsapp = loja.telefones.find((t) => t.whatsapp) ?? loja.telefones[0]!;
  const texto = mensagemConsulta({ peca: nomeDaPeca || "Por indicar", referencia, viatura, notas });
  const estado = produto ? avaliarCompatibilidade(produto, viatura).texto : temPeca && temViatura ? `Compatibilidade com ${nomeViatura(viatura)} por confirmar com o vendedor.` : null;
  const falta = [!temViatura && "a viatura", !temPeca && "a peça"].filter(Boolean).join(" e ");

  // Sem mais nada a dizer, junta-se o artigo do catálogo. Com referência ou notas, vai a descrição do cliente.
  const doCatalogo = !referencia.trim() && !notas.trim() ? produto : undefined;
  const livre = { descricao: [nomeDaPeca, notas.trim()].filter(Boolean).join(". ").slice(0, 160).trim(), referencia: referencia.trim() };
  const junta = linhas.some((l) => (l.tipo === "produto" ? l.produtoId === doCatalogo?.id : !doCatalogo && l.descricao === livre.descricao && l.referencia === livre.referencia));
  const foco = useFocoNaTroca(junta, (sitio) => primeiraLigacao(sitio) ?? ultimoBotao(sitio));

  return (
    <div className="margens pt-6 pb-20 md:pt-10 md:pb-28">
      <h1 className="titulo max-w-[14ch] text-[2.5rem] md:max-w-[20ch] md:text-[3.75rem]">Esta peça serve na minha viatura?</h1>
      <p className="mt-3 max-w-[56ch] text-[1.0625rem] md:text-[1.1875rem]">Só o vendedor pode confirmar. Este assistente junta o que ele precisa de saber numa única pergunta, para a resposta vir à primeira.</p>

      <div className="mt-9 grid grid-cols-1 gap-x-14 gap-y-12 md:mt-12 lg:grid-cols-[1.2fr_1fr]">
        <div className="flex min-w-0 flex-col gap-12">
          <Passo titulo="A viatura" feito={temViatura}>
            <FormularioViatura completo className="sm:grid-cols-2" />
            <LimparViatura className="mt-2" />
          </Passo>

          <Passo titulo="A peça" feito={temPeca} nota="Escreva o nome como o conhece, ou só a referência gravada na peça antiga.">
            <div className="grid grid-cols-1 gap-5">
              <div>
                <Campo id={`${id}-peca`} etiqueta="Que peça é?">
                  <input id={`${id}-peca`} className="campo" maxLength={80} autoComplete="off" placeholder="Por exemplo, bomba de água" value={peca} onChange={(e) => mudar({ peca: e.target.value, produtoId: null })} />
                </Campo>
                {lista.length > 0 && (
                  <fieldset className="mt-3">
                    <legend className="mb-2 text-[0.9375rem] text-tinta-2">É alguma destas? Pode deixar em branco.</legend>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {lista.map((p) => (
                        <label key={p.id} className="cantos-suaves relative flex cursor-pointer flex-col rounded-peca bg-branco p-2 shadow-[inset_0_0_0_1px_var(--color-linha)] transition-shadow has-checked:shadow-[inset_0_0_0_3px_var(--color-vermelho)] has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-tinta">
                          <input type="checkbox" className="sr-only" checked={p.id === produtoId} onChange={(e) => mudar({ produtoId: e.target.checked ? p.id : null })} />
                          <ImagemPeca nome={p.imagens[0]} tamanhos="(min-width: 40rem) 9rem, 42vw" className="aspect-square w-full" />
                          <span className="px-1 pt-1 pb-0.5 text-[0.9375rem] leading-tight font-semibold">{p.nome}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                )}
              </div>
              <Campo id={`${id}-ref`} etiqueta="Referência gravada na peça" opcional ajuda="Números e letras gravados no metal, no plástico ou na etiqueta da peça antiga.">
                <input id={`${id}-ref`} className="campo algarismos" maxLength={60} autoComplete="off" autoCapitalize="characters" spellCheck={false} aria-describedby={`${id}-ref-ajuda`} value={referencia} onChange={(e) => mudar({ referencia: e.target.value })} />
              </Campo>
              <Campo id={`${id}-notas`} etiqueta="O que se passa com a viatura?" opcional>
                <textarea id={`${id}-notas`} className="campo min-h-24" rows={3} maxLength={300} placeholder="Por exemplo, perde água pelo lado da correia" value={notas} onChange={(e) => mudar({ notas: e.target.value })} />
              </Campo>
            </div>
            {(peca || referencia || notas) && <button type="button" className="ligacao mt-2 min-h-11" onClick={() => { armazens.pergunta.definir(perguntaVazia); document.getElementById(`${id}-peca`)?.focus(); }}>Limpar a peça</button>}
          </Passo>
        </div>

        <section aria-labelledby={`${id}-pergunta`} className="min-w-0 lg:sticky lg:top-[calc(var(--topo)+1rem)] lg:self-start">
          <h2 id={`${id}-pergunta`} className="titulo text-[1.75rem]">A pergunta ao vendedor</h2>
          <p role="status" className="mt-2 flex min-h-12 items-start gap-2.5 leading-snug">
            {estado ? <><Icone nome="aviso" className="mt-px size-5.5" /><span className="font-semibold">{estado}</span></> : <span className="text-tinta-2">{falta ? `Falta indicar ${falta}.` : ""}</span>}
          </p>
          <BalaoMensagem texto={texto} className="mt-2" />
          {pronta ? (
            <div className="mt-4 grid grid-cols-1 gap-2.5">
              <a href={ligacaoWhatsApp(loja.indicativo, whatsapp.numero, texto)} target="_blank" rel="noopener noreferrer" className="botao botao-whatsapp text-[1.125rem]"><Icone nome="whatsapp" />Perguntar no WhatsApp</a>
              <div {...foco} className="grid grid-cols-1 gap-2">
                {junta ? (
                  <>
                    <p className="flex items-center gap-2 font-semibold"><Icone nome="certo" className="size-5.5 text-verde" />Já está na encomenda</p>
                    <Link href="/encomenda/" className="botao botao-contorno">Ver encomenda</Link>
                  </>
                ) : (
                  <button type="button" onClick={() => (doCatalogo ? adicionar(doCatalogo) : adicionarPecaLivre(livre))} className="botao botao-contorno"><Icone nome="mais" className="size-5" />Juntar à encomenda</button>
                )}
              </div>
              <p className="text-[0.9375rem] leading-snug text-tinta-2">Abre uma conversa com o número verdadeiro da Capita, {whatsapp.numero}. Nada é enviado sem tocar em enviar.</p>
            </div>
          ) : (
            <p className="mt-4 rounded-controlo bg-bancada px-4 py-3.5 text-center font-semibold text-tinta-2">Complete {falta || "os dados"} para perguntar</p>
          )}
        </section>
      </div>
    </div>
  );
}
