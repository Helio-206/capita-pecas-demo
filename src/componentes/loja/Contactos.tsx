"use client";

import { resumoHorario } from "@/dominio/horario";
import { ligacaoTelefone } from "@/dominio/mensagem";
import { useLoja } from "@/estado/loja";

export function ListaTelefones({ className = "" }: { className?: string }) {
  const loja = useLoja();
  return (
    <ul className={className}>
      {loja.telefones.map((t) => (
        <li key={t.numero}>
          <a href={ligacaoTelefone(loja.indicativo, t.numero)} className="algarismos inline-flex min-h-11 items-center hover:underline">{t.numero}</a>
        </li>
      ))}
    </ul>
  );
}

export function Morada({ className = "" }: { className?: string }) {
  const { morada } = useLoja();
  return (
    <address className={`not-italic ${className}`}>
      {morada.linhas.map((l) => <span key={l} className="block">{l}</span>)}
    </address>
  );
}

export function TabelaHorario({ className = "" }: { className?: string }) {
  const { horario, encerra } = useLoja();
  return (
    <dl className={`algarismos ${className}`}>
      {resumoHorario(horario, encerra).map((l) => (
        <div key={l.dias} className="flex justify-between gap-6 border-b border-current/25 py-2.5 last:border-0">
          <dt>{l.dias}</dt>
          <dd className="text-right font-bold">{l.horas}</dd>
        </div>
      ))}
    </dl>
  );
}
