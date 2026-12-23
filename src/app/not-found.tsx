import type { Metadata } from "next";
import Link from "next/link";
import { Engrenagem } from "@/componentes/marca/Engrenagem";

export const metadata: Metadata = { title: "Página não encontrada" };

export default function NaoEncontrada() {
  return (
    <div className="margens flex flex-col items-start gap-8 pt-8 pb-24 md:flex-row md:items-center md:gap-14 md:py-28">
      <Engrenagem className="w-52 text-vermelho md:w-80" />
      <div className="max-w-md">
        <h1 className="titulo text-[2.5rem] md:text-[3.75rem]">Esta peça não encaixa aqui</h1>
        <p className="mt-3 text-[1.0625rem]">O endereço não existe ou mudou. O catálogo e a encomenda continuam no sítio.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/catalogo/" className="botao botao-vermelho">Ver o catálogo</Link>
          <Link href="/" className="botao botao-contorno">Voltar ao início</Link>
        </div>
      </div>
    </div>
  );
}
