"use client";

import Link from "next/link";
import { nomeViatura } from "@/dominio/viatura";
import { useNoNavegador, useViatura } from "@/estado/loja";
import { Icone } from "../Icone";
import { FormularioViatura, LimparViatura } from "../viatura/FormularioViatura";

export function SuaViatura() {
  const viatura = useViatura();
  const pronto = useNoNavegador();
  const nome = pronto ? nomeViatura(viatura) : "";
  const completa = Boolean(viatura.marca && viatura.modelo && viatura.ano.length === 4);
  return (
    <section className="margens py-16 md:py-28" aria-labelledby="viatura-titulo">
      <div className="grid items-start gap-7 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
        <div>
          <h2 id="viatura-titulo" className="titulo text-[2.25rem] md:text-[3.5rem]">Qual é a sua viatura?</h2>
          <p className="mt-3 max-w-[40ch] text-[1.0625rem] md:text-[1.1875rem]">Diga uma vez. Fica guardada aqui e segue com cada pedido, para o vendedor confirmar se a peça serve.</p>
        </div>
        <div>
          <FormularioViatura className="md:grid-cols-[1fr_1fr_9rem]" />
          <div className="mt-5 flex min-h-13 flex-wrap items-center gap-x-5 gap-y-3" role="status">
            {completa && nome ? (
              <>
                <p className="flex items-center gap-2.5 text-[1.125rem] font-bold"><Icone nome="certo" className="text-verde" />{nome}</p>
                <Link href="/assistente/" className="botao botao-tinta">Consultar uma peça</Link>
                <LimparViatura />
              </>
            ) : (
              <p className="text-tinta-2">Não garantimos que uma peça serve: quem confirma é sempre o vendedor.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
