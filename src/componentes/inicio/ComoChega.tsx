"use client";

import Link from "next/link";
import type { Encomenda } from "@/dominio/encomenda";
import type { Produto } from "@/dominio/esquemas";
import { mensagemEncomenda } from "@/dominio/mensagem";
import { viaturaVazia } from "@/dominio/viatura";
import { useCatalogo, useLoja } from "@/estado/loja";
import { Icone, type NomeIcone } from "../Icone";
import { BalaoMensagem } from "../loja/BalaoMensagem";

const PASSOS = [
  { titulo: "Escolha as peças", texto: "Do catálogo, do motor aberto ou por palavras suas. Tudo na mesma encomenda." },
  { titulo: "Diga qual é a viatura", texto: "Marca, modelo e ano. O número do chassi, se o tiver à mão." },
  { titulo: "Envie pelo WhatsApp", texto: "A mensagem abre já escrita. O vendedor responde com preço, stock e entrega." },
];
const ICONES: Record<string, NomeIcone> = { orcamento: "whatsapp", entrega: "entrega", metade: "relogio" };

/** Pastilhas e filtro, ou os primeiros do catálogo se a loja os retirar. */
function encomendaDeExemplo(produtos: Produto[]): Encomenda {
  const preferidos = ["pastilhas-travao", "filtro-oleo"].filter((id) => produtos.some((p) => p.id === id));
  const ids = [...new Set([...preferidos, ...produtos.map((p) => p.id)])].slice(0, 2);
  return {
    codigo: "CP-231226-EXEM",
    linhas: ids.map((id, i) => ({ chave: `produto:${id}`, tipo: "produto", produtoId: id, quantidade: i + 1 })),
    entrega: { modo: "domicilio", zona: "Golfe 2" },
    nome: "Cliente de exemplo",
    notas: "",
  };
}

export function ComoChega() {
  const { produtos } = useCatalogo();
  const loja = useLoja();
  const whatsapp = loja.telefones.find((t) => t.whatsapp) ?? loja.telefones[0]!;
  const texto = mensagemEncomenda({ encomenda: encomendaDeExemplo(produtos), viatura: { ...viaturaVazia, marca: "Toyota", modelo: "Hilux", ano: "2015", motor: "gasóleo" }, produtos });
  return (
    <section className="bg-branco py-16 md:py-28" aria-labelledby="pedido-titulo">
      <div className="margens">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_1.1fr] lg:grid-rows-[auto_1fr] lg:gap-x-20">
          <div>
            <h2 id="pedido-titulo" className="titulo text-[2.25rem] md:text-[3.5rem]">O pedido chega completo ao vendedor</h2>
            <ol className="mt-7 flex flex-col gap-6 md:mt-10">
              {PASSOS.map((p, i) => (
                <li key={p.titulo} className="flex gap-4">
                  <span className="algarismos grid size-9 shrink-0 place-items-center rounded-full text-[1.0625rem] font-bold shadow-[inset_0_0_0_2px_var(--color-tinta)]">{i + 1}</span>
                  <div>
                    <h3 className="text-[1.25rem] leading-tight font-bold">{p.titulo}</h3>
                    <p className="mt-1 max-w-[42ch] text-tinta-2">{p.texto}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <figure className="lg:row-span-2">
            <BalaoMensagem texto={texto} className="md:p-8" />
            <figcaption className="mt-2.5 text-[0.9375rem] text-tinta-2">Exemplo da mensagem que chega ao {whatsapp.numero}. Nada segue sem o cliente tocar em enviar.</figcaption>
          </figure>
          <div className="border-t border-linha pt-6">
            <h3 className="text-[1.25rem] leading-tight font-bold">E do lado da loja?</h3>
            <p className="mt-1 max-w-[46ch] text-tinta-2">A mensagem vira um pedido arrumado: por orçamentar, à espera do cliente, por entregar. É lá também que se mudam preços, fotografias e contactos.</p>
            <Link href="/administracao/" className="botao botao-tinta mt-4">Ver o lado da loja</Link>
          </div>
        </div>

        <ul className="mt-14 grid grid-cols-1 gap-x-10 gap-y-7 border-t border-linha pt-8 md:mt-24 md:grid-cols-3 md:pt-10">
          {loja.servicos.map((s) => (
            <li key={s.id} className="flex gap-4 md:flex-col md:gap-3">
              <Icone nome={ICONES[s.id] ?? "certo"} className="size-8 text-vermelho" />
              <div>
                <h3 className="text-[1.25rem] leading-tight font-bold">{s.titulo}</h3>
                {s.estado === "brevemente" && <p className="mt-1.5 inline-block rounded-md bg-rosa px-2 py-0.5 text-[0.875rem] font-semibold text-vermelho-2">Brevemente, segundo a loja</p>}
                <p className="mt-1.5 max-w-[40ch] text-tinta-2">{s.texto}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
