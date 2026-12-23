"use client";

import { useId, useState } from "react";
import { completude, somaConhecida, totalArtigos, type Falta } from "@/dominio/encomenda";
import { ligacaoTelefone, ligacaoWhatsApp, mensagemEncomenda } from "@/dominio/mensagem";
import { formatarKwanzas } from "@/dominio/preco";
import { nomeViatura } from "@/dominio/viatura";
import { alterarDados, limparEncomenda } from "@/estado/accoes";
import { useCatalogo, useEncomenda, useLoja, useNoNavegador, useViatura } from "@/estado/loja";
import { Campo } from "../Campo";
import { Icone } from "../Icone";
import { BalaoMensagem } from "../loja/BalaoMensagem";
import { BotaoCopiar } from "../loja/BotaoCopiar";
import { Engrenagem } from "../marca/Engrenagem";
import { Passo } from "../Passo";
import { FormularioViatura, LimparViatura } from "../viatura/FormularioViatura";
import { EncomendaVazia } from "./EncomendaVazia";
import { LinhaEncomenda } from "./LinhaEncomenda";
import { PecaForaDoCatalogo } from "./PecaForaDoCatalogo";

const NOMES: Record<Falta, string> = { artigos: "os artigos", viatura: "a viatura", entrega: "a entrega", nome: "o nome" };
const lista = new Intl.ListFormat("pt", { type: "conjunction" });

export function PaginaEncomenda() {
  const id = useId();
  const pronto = useNoNavegador();
  const encomenda = useEncomenda();
  const viatura = useViatura();
  const catalogo = useCatalogo();
  const loja = useLoja();
  const [aberto, setAberto] = useState<string | null>(null);

  if (!pronto) return <Esqueleto />;
  if (!encomenda.linhas.length) return <EncomendaVazia />;

  const { dentes, falta } = completude(encomenda, viatura);
  const completa = falta.length === 0;
  const total = totalArtigos(encomenda);
  const soma = somaConhecida(encomenda, catalogo.produtos);
  const whatsapp = loja.telefones.find((t) => t.whatsapp) ?? loja.telefones[0]!;
  const texto = mensagemEncomenda({ encomenda, viatura, produtos: catalogo.produtos });
  const destino = ligacaoWhatsApp(loja.indicativo, whatsapp.numero, texto);
  const oQueFalta = completa ? "Pedido completo" : `${falta.length === 1 ? "Falta" : "Faltam"} ${lista.format(falta.map((f) => NOMES[f]))}`;
  const enviar = { href: destino, target: "_blank", rel: "noopener noreferrer", onClick: () => setAberto(encomenda.codigo) };

  return (
    <div className="margens pt-6 pb-36 md:pt-10 md:pb-24">
      <h1 className="titulo text-[2.5rem] md:text-[3.75rem]">A sua encomenda</h1>
      <p className="algarismos mt-1 text-tinta-2">{total} {total === 1 ? "artigo" : "artigos"}, pedido {encomenda.codigo}</p>

      <div className="mt-6 grid gap-x-12 gap-y-10 md:mt-8 lg:grid-cols-[1.25fr_1fr]">
        <div className="flex min-w-0 flex-col gap-11">
          <section aria-label="Artigos">
            <ul className="flex flex-col divide-y divide-linha border-y border-linha">
              {encomenda.linhas.map((l) => <LinhaEncomenda key={l.chave} linha={l} />)}
            </ul>
            {soma && (
              <p className="algarismos flex flex-wrap items-baseline justify-between gap-x-6 border-b border-linha py-4">
                <span className="font-semibold">Soma dos preços escritos{soma.semPreco > 0 && <span className="block font-normal text-tinta-2">{soma.semPreco === 1 ? "Falta orçamentar 1 artigo" : `Falta orçamentar ${soma.semPreco} artigos`}</span>}</span>
                <span className="text-[1.375rem] font-bold">{formatarKwanzas(soma.valor)}</span>
              </p>
            )}
            <PecaForaDoCatalogo />
          </section>

          <Passo titulo="A viatura" feito={!falta.includes("viatura")} nota="O vendedor precisa dela para confirmar se as peças servem.">
            <FormularioViatura completo className="sm:grid-cols-2" />
            <LimparViatura className="mt-2" />
          </Passo>

          <Passo titulo="Como quer receber" feito={!falta.includes("entrega")}>
            <fieldset>
              <legend className="sr-only">Forma de entrega</legend>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Opcao nome={`${id}-entrega`} marcada={encomenda.entrega.modo === "loja"} aoEscolher={() => alterarDados({ entrega: { ...encomenda.entrega, modo: "loja" } })} icone="loja" titulo="Levanto na loja" texto={loja.morada.linhas[0]!} />
                <Opcao nome={`${id}-entrega`} marcada={encomenda.entrega.modo === "domicilio"} aoEscolher={() => alterarDados({ entrega: { ...encomenda.entrega, modo: "domicilio" } })} icone="entrega" titulo="Entrega ao domicílio" texto="Custo e prazo a confirmar" />
              </div>
            </fieldset>
            <div className="abre" data-aberto={encomenda.entrega.modo === "domicilio"} inert={encomenda.entrega.modo !== "domicilio"}>
              <div>
                <Campo id={`${id}-zona`} etiqueta="Bairro ou zona" className="pt-4 pb-1">
                  <input id={`${id}-zona`} className="campo" maxLength={120} autoComplete="address-level2" placeholder="Por exemplo, Golfe 2, perto do mercado" value={encomenda.entrega.zona} onChange={(e) => alterarDados({ entrega: { ...encomenda.entrega, zona: e.target.value } })} />
                </Campo>
              </div>
            </div>
            <p className="mt-4 flex gap-3 rounded-peca bg-bancada p-4 text-[0.9375rem] leading-snug">
              <Icone nome="relogio" className="size-5.5" />
              <span><strong className="font-bold">Brevemente: pague metade e receba em casa.</strong> A Capita anunciou esta opção a 5 de Novembro de 2026. Quando estiver activa, é aqui que se escolhe.</span>
            </p>
          </Passo>

          <Passo titulo="O seu nome" feito={!falta.includes("nome")}>
            <div className="grid gap-4">
              <Campo id={`${id}-nome`} etiqueta="Nome">
                <input id={`${id}-nome`} className="campo" maxLength={60} autoComplete="name" value={encomenda.nome} onChange={(e) => alterarDados({ nome: e.target.value })} />
              </Campo>
              <Campo id={`${id}-notas`} etiqueta="Notas para o vendedor" opcional>
                <textarea id={`${id}-notas`} className="campo min-h-24" rows={3} maxLength={400} value={encomenda.notas} onChange={(e) => alterarDados({ notas: e.target.value })} placeholder="Por exemplo, só preciso das pastilhas da frente" />
              </Campo>
            </div>
          </Passo>
        </div>

        <section aria-labelledby={`${id}-mensagem`} id="enviar" className="min-w-0 scroll-mt-[calc(var(--topo)+1rem)] lg:sticky lg:top-[calc(var(--topo)+1rem)] lg:max-h-[calc(100dvh-var(--topo)-2rem)] lg:self-start lg:overflow-y-auto">
          <div className="hidden items-center gap-5 pb-6 lg:flex">
            <Roda dentes={dentes} completa={completa} total={total} className="size-28" />
            <p className="titulo text-[1.75rem]" aria-live="polite">{oQueFalta}</p>
          </div>
          <h2 id={`${id}-mensagem`} className="titulo text-[1.75rem] lg:text-[1.375rem]">Assim chega ao WhatsApp da loja</h2>
          <BalaoMensagem texto={texto} rolavel className="mt-3 lg:max-h-[38dvh] lg:overflow-y-auto" />

          {aberto === encomenda.codigo ? (
            <div role="status" className="cantos-suaves mt-4 rounded-peca bg-branco p-4">
              <p className="flex gap-3 text-[1.0625rem] leading-snug font-semibold"><Icone nome="certo" className="text-verde" />O WhatsApp abriu com o pedido escrito. A mensagem só segue quando tocar em enviar.</p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <a {...enviar} className="botao botao-whatsapp"><Icone nome="whatsapp" />Abrir outra vez</a>
                <button type="button" className="botao botao-contorno" onClick={() => { limparEncomenda(); setAberto(null); }}>Começar encomenda nova</button>
              </div>
            </div>
          ) : (
            <>
              <a {...enviar} className="botao botao-whatsapp mt-4 w-full text-[1.125rem]"><Icone nome="whatsapp" />Abrir no WhatsApp</a>
              <p className="mt-2.5 text-[0.9375rem] leading-snug text-tinta-2">Abre uma conversa com o número verdadeiro da Capita, {whatsapp.numero}. Nada é enviado sem tocar em enviar.</p>
            </>
          )}
          <div className="mt-3 flex flex-wrap gap-2.5">
            <BotaoCopiar texto={texto} aviso="Pedido copiado" className="botao-contorno min-h-11 flex-1 px-4">Copiar pedido</BotaoCopiar>
            <a href={ligacaoTelefone(loja.indicativo, whatsapp.numero)} className="botao botao-contorno min-h-11 flex-1 px-4"><Icone nome="telefone" className="size-5" />Ligar</a>
          </div>
        </section>
      </div>

      {/* No telemóvel a engrenagem acompanha o preenchimento, sempre à vista. */}
      <div className="fixed inset-x-0 bottom-(--barra) z-30 border-t border-linha bg-branco px-4 py-2 lg:hidden">
        <div className="mx-auto flex max-w-2xl items-center gap-3">
          <Roda dentes={dentes} completa={completa} total={total} className="size-13" />
          <p className="flex-1 leading-tight font-semibold" aria-live="polite">{oQueFalta}{completa && viatura.modelo ? <span className="block text-[0.875rem] font-normal text-tinta-2">{nomeViatura(viatura)}</span> : null}</p>
          {completa ? (
            <a {...enviar} className="botao botao-whatsapp min-h-12 px-4"><Icone nome="whatsapp" className="size-5.5" />Enviar</a>
          ) : (
            <a href="#enviar" className="botao botao-tinta min-h-12 px-4">Rever</a>
          )}
        </div>
      </div>
    </div>
  );
}

function Roda({ dentes, completa, total, className }: { dentes: number; completa: boolean; total: number; className: string }) {
  return (
    <span className={`relative grid shrink-0 place-items-center ${className}`} aria-hidden="true">
      <Engrenagem inclinada={false} dentes={dentes} volta={completa ? 360 + total * 30 : total * 30} className="absolute inset-0 size-full text-vermelho" />
      {completa ? <Icone nome="certo" className="cresce relative size-[42%]" /> : <span className="algarismos relative text-[1.125rem] font-bold lg:text-[2rem]">{total}</span>}
    </span>
  );
}

function Opcao({ nome, marcada, aoEscolher, icone, titulo, texto }: { nome: string; marcada: boolean; aoEscolher: () => void; icone: "loja" | "entrega"; titulo: string; texto: string }) {
  return (
    <label className="cantos-suaves relative flex cursor-pointer items-start gap-3 rounded-peca bg-branco p-4 shadow-[inset_0_0_0_1.5px_#8a97a8] transition-shadow has-checked:shadow-[inset_0_0_0_3px_var(--color-vermelho)] has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-tinta">
      <input type="radio" name={nome} checked={marcada} onChange={aoEscolher} className="sr-only" />
      <Icone nome={icone} className="size-7" />
      <span className="leading-snug"><span className="block font-bold">{titulo}</span><span className="text-[0.9375rem] text-tinta-2">{texto}</span></span>
    </label>
  );
}

function Esqueleto() {
  return (
    <div className="margens pt-6 pb-24 md:pt-10" aria-busy="true">
      <h1 className="titulo text-[2.5rem] md:text-[3.75rem]">A sua encomenda</h1>
      <p role="status" className="sr-only">A abrir a encomenda</p>
      <div aria-hidden="true" className="mt-8 flex max-w-2xl flex-col gap-3">
        {[0, 1, 2].map((i) => <div key={i} className="espera h-24 rounded-peca" />)}
      </div>
    </div>
  );
}
