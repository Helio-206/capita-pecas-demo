"use client";

import { ligacaoTelefone } from "@/dominio/mensagem";
import { porExtenso } from "@/dominio/origem";
import { useLoja } from "@/estado/loja";
import { Icone } from "../Icone";
import { ListaTelefones, Morada, TabelaHorario } from "../loja/Contactos";
import { EstadoDaLoja } from "../loja/EstadoDaLoja";

/** Em Luanda chega-se por referências: o ponto de encontro vem antes da rua. */
export function AALoja() {
  const loja = useLoja();
  return (
    <section id="loja" className="em-escuro bg-tinta py-16 text-branco md:py-28" aria-labelledby="loja-titulo">
      <div className="margens">
        <h2 id="loja-titulo" className="titulo max-w-[16ch] text-[2.75rem] wrap-anywhere md:text-[6rem]">{loja.morada.referencia || "Venha à loja"}</h2>
        <div className="mt-8 grid grid-cols-1 gap-x-12 gap-y-9 md:mt-14 md:grid-cols-2 lg:grid-cols-[1.1fr_1.2fr_1fr]">
          <div>
            <Morada className="text-[1.25rem] leading-snug font-semibold" />
            <div className="mt-5 flex flex-wrap gap-2.5">
              <a href={loja.morada.mapa} target="_blank" rel="noopener noreferrer" className="botao botao-vermelho"><Icone nome="sitio" className="size-5.5" />Abrir no mapa</a>
              <a href={ligacaoTelefone(loja.indicativo, loja.telefones[0]!.numero)} className="botao botao-branco"><Icone nome="telefone" className="size-5.5" />Ligar</a>
            </div>
          </div>
          <div>
            <EstadoDaLoja className="text-[1.25rem] font-semibold" />
            <TabelaHorario className="mt-3 text-[1.0625rem]" />
          </div>
          <div>
            <ListaTelefones className="-mt-2 text-[1.625rem] font-bold" />
            {loja.consultadoEm && <p className="mt-2 max-w-[34ch] text-[0.9375rem] text-branco/80">Contactos, morada e horário lidos nas páginas públicas da loja a {porExtenso(loja.consultadoEm)}. Falta confirmar com a Capita.</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
