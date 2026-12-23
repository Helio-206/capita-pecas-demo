import type { ReactNode } from "react";
import { Icone } from "./Icone";

/** Uma parte de um formulário comprido. A marca vermelha aparece quando já não falta nada nela. */
export function Passo({ id, titulo, nota, feito, children }: { id?: string; titulo: string; nota?: string; feito: boolean; children: ReactNode }) {
  return (
    <section id={id}>
      <div className="mb-4">
        <h2 className="titulo flex items-center gap-2.5 text-[1.75rem]">
          {titulo}
          {feito && <span className="cresce grid size-7 place-items-center rounded-full bg-vermelho text-branco"><Icone nome="certo" className="size-4.5" /><span className="sr-only">Preenchido</span></span>}
        </h2>
        {nota && <p className="mt-1 max-w-[56ch] text-tinta-2">{nota}</p>}
      </div>
      {children}
    </section>
  );
}
