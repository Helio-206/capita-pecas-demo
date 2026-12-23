import Link from "next/link";

export function FaixaDemonstracao() {
  return (
    <aside aria-label="Aviso de demonstração" className="em-escuro bg-tinta text-branco">
      <p className="margens flex min-h-9 flex-wrap items-center justify-center gap-x-2 py-1 text-center text-[0.8125rem] leading-snug">
        Demonstração, não é o site oficial.
        <Link href="/sobre-a-demonstracao/" className="ligacao py-1">O que é real aqui</Link>
      </p>
    </aside>
  );
}
