"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { mensagemEncomenda } from "@/dominio/mensagem";
import { anterior, arrumar, ESTADOS, jaArrumado, lerPedido, seguinte, type EstadoPedido, type Pedido } from "@/dominio/pedido";
import { armazens, useArmazem, useCatalogo, useEncomenda, useViatura } from "@/estado/loja";
import { arrumarPedido, nomeDoPedido, passarPara, retirarExemplos, retirarPedido } from "@/estado/pedidos";
import { Campo } from "../Campo";
import { deslizar } from "../deslizar";
import { useFocoNaTroca } from "../foco";
import { Icone } from "../Icone";

const cartaoDe = (pedido: Pedido) => document.getElementById(`pedido-${pedido.id}`);

/** O cartão muda de coluna à vista de quem carregou, e o foco vai com ele. */
const mover = (pedido: Pedido, estado: EstadoPedido) => deslizar("article[id^=pedido-]", `pedido-${pedido.id}`, () => {
  flushSync(() => passarPara(pedido, estado));
  cartaoDe(pedido)?.focus({ preventScroll: true });
});

/** Uma proposta para a loja: cada mensagem do WhatsApp vira um pedido com estado, em vez de se perder na conversa. */
export function Pedidos() {
  const id = useId();
  const pedidos = useArmazem(armazens.pedidos);
  const encomenda = useEncomenda();
  const viatura = useViatura();
  const { produtos } = useCatalogo();
  const campo = useRef<HTMLTextAreaElement>(null);
  const [aColar, setAColar] = useState(false);
  const [texto, setTexto] = useState("");
  const [erro, setErro] = useState<string | null>(null);

  const foco = useFocoNaTroca(pedidos.length, (quadro) => quadro);

  const daqui = encomenda.linhas.length ? mensagemEncomenda({ encomenda, viatura, produtos }) : "";
  const lidoDaqui = lerPedido(daqui);
  const porTrazer = lidoDaqui && !jaArrumado(pedidos, lidoDaqui);

  const receber = (mensagem: string): boolean => {
    const pedido = flushSync(() => arrumarPedido(mensagem));
    if (!pedido) return false;
    const cartao = cartaoDe(pedido);
    cartao?.focus({ preventScroll: true });
    cartao?.scrollIntoView({ block: "center" });
    return true;
  };
  const colar = (e: FormEvent) => {
    e.preventDefault();
    if (receber(texto)) { setTexto(""); setErro(null); setAColar(false); return; }
    setErro("Isto não parece um pedido feito no site. Cole a mensagem inteira, desde “Olá, Capita Peças!” até ao fim.");
    campo.current?.focus();
  };

  return (
    <>
      <p className="max-w-[62ch]">Quando um pedido chegar pelo WhatsApp, copie a mensagem e cole-a aqui. Fica arrumada por estado, do orçamento à entrega, sem se perder na conversa.</p>
      <div className="mt-4 flex flex-wrap gap-2.5">
        <button type="button" className="botao botao-vermelho" aria-expanded={aColar} aria-controls={`${id}-colar`} onClick={() => { setAColar((v) => !v); if (!aColar) requestAnimationFrame(() => campo.current?.focus({ preventScroll: true })); }}><Icone nome={aColar ? "menos" : "mais"} className="size-5" />Colar uma mensagem</button>
        {porTrazer && <button type="button" className="botao botao-contorno" onClick={() => receber(daqui)}><Icone nome="importar" className="size-5" />Trazer a encomenda deste navegador</button>}
      </div>
      <div id={`${id}-colar`} className="abre" data-aberto={aColar} inert={!aColar}>
        <div>
          <form noValidate onSubmit={colar} className="cantos-suaves mt-4 mb-1 max-w-2xl rounded-peca bg-branco p-4">
            <Campo id={`${id}-texto`} etiqueta="Mensagem recebida no WhatsApp" erro={erro}>
              <textarea ref={campo} id={`${id}-texto`} className="campo min-h-32" rows={5} maxLength={20000} aria-invalid={Boolean(erro)} aria-describedby={erro ? `${id}-texto-erro` : undefined} value={texto} onChange={(e) => { setTexto(e.target.value); setErro(null); }} />
            </Campo>
            <button type="submit" className="botao botao-tinta mt-3 w-full sm:w-auto">Arrumar pedido</button>
          </form>
        </div>
      </div>

      <div {...foco} tabIndex={-1} className="mt-5">
        {pedidos.some((p) => p.exemplo) && (
          <p className="flex flex-wrap items-center gap-x-4 text-tinta-2">
            Os que se chamam “Exemplo” são inventados, só para ver como funciona.
            <button type="button" className="ligacao min-h-11 text-tinta" onClick={retirarExemplos}>Retirar os exemplos</button>
          </p>
        )}

        <div className="mt-4 grid grid-cols-1 items-start gap-x-5 gap-y-8 lg:grid-cols-3">
          {arrumar(pedidos).map((g) => (g.id !== "entregue" || g.pedidos.length > 0) && (
            <section key={g.id} aria-labelledby={`${id}-${g.id}`} className={g.id === "entregue" ? "lg:col-span-3" : "lg:rounded-painel lg:bg-bancada lg:p-3"}>
              <h2 id={`${id}-${g.id}`} className="flex items-baseline gap-2.5 lg:px-1 lg:pt-1.5"><span className="titulo text-[1.5rem]">{g.nome}</span> <span className="algarismos text-[1.125rem] font-bold text-tinta-2">{g.pedidos.length}</span></h2>
              {g.pedidos.length > 0 ? (
                <ul className={`mt-3 grid grid-cols-1 items-start gap-3 md:grid-cols-2 ${g.id === "entregue" ? "lg:grid-cols-3" : "lg:grid-cols-1"}`}>
                  {g.pedidos.map((p) => <li key={p.id}><Cartao pedido={p} /></li>)}
                </ul>
              ) : (
                <p className="mt-1 text-tinta-2 lg:px-1 lg:pb-2">Nenhum pedido.</p>
              )}
            </section>
          ))}
        </div>
      </div>
    </>
  );
}

function Cartao({ pedido }: { pedido: Pedido }) {
  const id = `pedido-${pedido.id}`;
  const nome = nomeDoPedido(pedido);
  const passo = ESTADOS.find((e) => e.id === pedido.estado)!;
  const [depois, antes] = [seguinte(pedido.estado), anterior(pedido.estado)];
  return (
    <article id={id} tabIndex={-1} aria-labelledby={`${id}-nome`} className="cantos-suaves relative flex flex-col gap-3 rounded-peca bg-branco p-4 pb-1.5 shadow-[inset_0_0_0_1px_var(--color-linha)]">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h3 id={`${id}-nome`} className="min-w-0 text-[1.1875rem] leading-tight font-bold wrap-anywhere">{nome}</h3>
        {pedido.codigo && <p className="algarismos text-[0.875rem] text-tinta-2">{pedido.codigo}</p>}
      </div>
      <ul className="flex flex-col gap-1.5 border-y border-linha py-2.5">
        {pedido.artigos.map((a, i) => (
          <li key={i} className="flex gap-2.5 leading-snug">
            <span className="algarismos w-8 shrink-0 font-bold">{a.quantidade} ×</span>
            <span className="min-w-0 wrap-anywhere"><span className="font-semibold">{a.nome}</span>{a.referencia && <span className="algarismos block text-[0.875rem] text-tinta-2">{a.referencia}</span>}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-1.5 text-[0.9375rem] leading-snug">
        <p className="flex gap-2.5"><Icone nome="viatura" className="size-5 shrink-0" /><span className="min-w-0 wrap-anywhere">{pedido.viatura || "Viatura por indicar"}{pedido.chassi && <span className="algarismos block text-tinta-2">Chassi {pedido.chassi}</span>}</span></p>
        <p className="flex gap-2.5"><Icone nome={pedido.entrega === "Levanto na loja" ? "loja" : "entrega"} className="size-5 shrink-0" /><span className="min-w-0 wrap-anywhere">{pedido.entrega || "Entrega por combinar"}</span></p>
        {pedido.notas && <p className="mt-1 rounded-controlo bg-papel px-3 py-2 wrap-anywhere whitespace-pre-line">{pedido.notas}</p>}
      </div>
      <div>
        {depois && <button type="button" onClick={() => mover(pedido, depois)} className="botao botao-tinta min-h-12 w-full">{passo.feito}</button>}
        <div className="mt-1 flex justify-between gap-4 text-[0.9375rem]">
          {antes && <button type="button" onClick={() => mover(pedido, antes)} className="ligacao min-h-11">Voltar atrás</button>}
          <button type="button" onClick={() => retirarPedido(pedido)} aria-label={`Retirar o pedido de ${nome}`} className="ligacao ml-auto min-h-11">Retirar</button>
        </div>
      </div>
    </article>
  );
}
