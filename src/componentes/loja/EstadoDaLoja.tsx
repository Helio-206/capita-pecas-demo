"use client";

import { useEffect, useState } from "react";
import { estadoLoja } from "@/dominio/horario";
import { useLoja, useNoNavegador } from "@/estado/loja";

/** "Aberto agora, fecha às 16:00", calculado com a hora de Luanda e o horário publicado pela loja. */
export function EstadoDaLoja({ className = "" }: { className?: string }) {
  const { horario } = useLoja();
  const noNavegador = useNoNavegador();
  const [agora, setAgora] = useState(() => new Date());
  useEffect(() => {
    const relogio = setInterval(() => setAgora(new Date()), 30_000);
    return () => clearInterval(relogio);
  }, []);
  if (!noNavegador) return <span className={`inline-block min-h-[1.5em] ${className}`}>&nbsp;</span>;
  const { aberta, texto } = estadoLoja(horario, agora);
  return (
    <span className={`algarismos inline-flex items-center gap-2.5 ${className}`}>
      <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${aberta ? "bg-whatsapp" : "bg-current opacity-50"}`} />
      {texto}
    </span>
  );
}
