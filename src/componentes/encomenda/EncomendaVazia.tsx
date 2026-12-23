import Link from "next/link";
import { Engrenagem } from "../marca/Engrenagem";

export function EncomendaVazia() {
  return (
    <div className="margens pt-6 pb-24 md:pt-10">
      <h1 tabIndex={-1} className="titulo w-fit text-[2.5rem] md:text-[3.75rem]">A sua encomenda</h1>
      <div className="mt-10 flex flex-col items-start gap-6 md:flex-row md:items-center md:gap-12">
        <Engrenagem className="w-48 text-vermelho md:w-64" />
        <div className="max-w-md">
          <p className="titulo text-[1.75rem]">Ainda não escolheu nenhuma peça</p>
          <p className="mt-2 text-[1.0625rem]">Junte as peças de que precisa. A engrenagem fecha à medida que o pedido fica completo e segue tudo de uma vez para o vendedor.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/catalogo/" className="botao botao-vermelho">Ver o catálogo</Link>
            <Link href="/assistente/" className="botao botao-contorno">Consultar por viatura</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
