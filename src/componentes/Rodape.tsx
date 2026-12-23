import Link from "next/link";
import catalogo from "#dados/catalogo.json";
import loja from "#dados/loja.json";
import { ListaTelefones, Morada } from "./loja/Contactos";
import { Logo } from "./marca/Logo";

export function Rodape() {
  return (
    <footer className="em-escuro bg-tinta text-branco">
      <div className="margens grid grid-cols-1 gap-x-10 gap-y-9 pt-12 pb-10 md:grid-cols-[1.3fr_1.6fr_1fr] md:pt-16">
        <div className="flex flex-col items-start gap-5">
          <Logo claro className="h-20 w-auto" />
          <Morada className="leading-relaxed" />
          <ListaTelefones className="-my-2 text-[1.125rem] font-bold" />
        </div>
        <nav aria-label="Catálogo, no rodapé">
          <h2 className="mb-2 font-bold">Catálogo</h2>
          <ul className="duas-colunas gap-x-6 [--minimo:7rem]">
            {catalogo.categorias.map((c) => (
              <li key={c.id}>
                <Link href={`/catalogo/${c.id}/`} className="flex min-h-11 items-center leading-tight hover:underline">{c.nome}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="mb-2 font-bold">Nas redes</h2>
          <ul>
            {loja.redes.map((r) => (
              <li key={r.nome}>
                <a href={r.url} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center hover:underline">{r.nome}: {r.etiqueta}</a>
              </li>
            ))}
          </ul>
          <h2 className="mt-5 mb-2 font-bold">Demonstração</h2>
          <ul>
            <li><Link href="/sobre-a-demonstracao/" className="flex min-h-11 items-center hover:underline">O que é real e o que é exemplo</Link></li>
            <li><Link href="/administracao/" className="flex min-h-11 items-center hover:underline">Administração</Link></li>
          </ul>
        </div>
        <p className="max-w-[60ch] border-t border-branco/25 pt-6 text-[0.9375rem] md:col-span-3">
          Este site é uma proposta feita para apresentar à Capita Peças Comercial. Não foi encomendado nem aprovado pela loja. Os artigos são exemplos e nenhum preço, stock ou prazo aqui escrito obriga a loja.
        </p>
      </div>
    </footer>
  );
}
