"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { esquemaLoja, type Loja } from "@/dominio/esquemas";
import { mudarLoja } from "@/estado/rascunho";
import { Campo } from "../Campo";
import { Icone } from "../Icone";
import { descarregarJson } from "./ficheiros";

type Turno = { dias: number[]; aberto: boolean; abre: string; fecha: string };
const GRUPOS = [{ nome: "Segunda a sexta", dias: [1, 2, 3, 4, 5] }, { nome: "Sábado", dias: [6] }, { nome: "Domingo", dias: [0] }];

export function FormularioLoja({ loja }: { loja: Loja }) {
  const id = useId();
  const formulario = useRef<HTMLFormElement>(null);
  const [dados, setDados] = useState(loja);
  const [turnos, setTurnos] = useState<Turno[]>(() => GRUPOS.map(({ dias }) => {
    const t = loja.horario.find((h) => h.dias.includes(dias[0]!));
    return { dias, aberto: Boolean(t), abre: t?.abre ?? "08:00", fecha: t?.fecha ?? "13:00" };
  }));
  const [erros, setErros] = useState<Record<string, string>>({});

  function guardar(e: FormEvent) {
    e.preventDefault();
    const nova = {
      ...dados,
      morada: { ...dados.morada, linhas: dados.morada.linhas.map((l) => l.trim()).filter(Boolean), referencia: dados.morada.referencia.trim() },
      horario: turnos.filter((t) => t.aberto).map(({ dias, abre, fecha }) => ({ dias, abre, fecha })),
    };
    const r = esquemaLoja.safeParse(nova);
    const novos: Record<string, string> = {};
    if (!r.success) {
      for (const { path, message } of r.error.issues) {
        const [raiz, indice] = path;
        if (raiz === "horario") {
          const aberto = turnos.filter((t) => t.aberto)[Number(indice)];
          novos[`horario.${turnos.indexOf(aberto!)}`] ??= message;
        } else novos[raiz === "telefones" ? `telefones.${String(indice)}` : String(raiz)] ??= message;
      }
    }
    setErros(novos);
    if (!r.success) {
      requestAnimationFrame(() => formulario.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    mudarLoja(r.data, "Contactos guardados. Já aparecem em todo o site");
  }

  const turno = (i: number, parte: Partial<Turno>) => setTurnos((ts) => ts.map((t, j) => (j === i ? { ...t, ...parte } : t)));
  const linha = (i: number, texto: string) => setDados((d) => ({ ...d, morada: { ...d.morada, linhas: [0, 1].map((j) => (j === i ? texto : (d.morada.linhas[j] ?? ""))) } }));

  return (
    <form ref={formulario} noValidate onSubmit={guardar} className="grid max-w-4xl gap-x-12 gap-y-10 lg:grid-cols-2">
      <section>
        <h2 className="titulo mb-4 text-[1.625rem]">Telefones</h2>
        <div className="grid gap-5">
          {dados.telefones.map((t, i) => (
            <div key={i}>
              <Campo id={`${id}-tel-${i}`} etiqueta={`Telefone ${i + 1}`} erro={erros[`telefones.${i}`]}>
                <input id={`${id}-tel-${i}`} className="campo algarismos" inputMode="tel" autoComplete="off" maxLength={11} aria-invalid={Boolean(erros[`telefones.${i}`])} aria-describedby={erros[`telefones.${i}`] ? `${id}-tel-${i}-erro` : undefined} value={t.numero}
                  onChange={(e) => {
                    const n = e.target.value.replace(/\D/g, "").slice(0, 9);
                    const numero = [n.slice(0, 3), n.slice(3, 6), n.slice(6)].filter(Boolean).join(" ");
                    setDados((d) => ({ ...d, telefones: d.telefones.map((x, j) => (j === i ? { ...x, numero } : x)) }));
                  }} />
              </Campo>
              <label className="mt-1 flex min-h-11 cursor-pointer items-center gap-3">
                <input type="radio" name={`${id}-whatsapp`} className="size-5.5 accent-vermelho" checked={t.whatsapp} onChange={() => setDados((d) => ({ ...d, telefones: d.telefones.map((x, j) => ({ ...x, whatsapp: j === i })) }))} />
                Recebe os pedidos no WhatsApp
              </label>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="titulo mb-4 text-[1.625rem]">Horário</h2>
        <div className="grid gap-4">
          {turnos.map((t, i) => {
            const nome = GRUPOS[i]!.nome;
            const erro = erros[`horario.${i}`];
            return (
              <fieldset key={nome}>
                <legend className="mb-1 font-semibold">{nome}</legend>
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-x-3 sm:grid-cols-[6rem_1fr_auto_1fr]">
                  <label className="col-span-3 flex min-h-11 cursor-pointer items-center gap-2.5 sm:col-span-1"><input type="checkbox" className="size-5.5 accent-vermelho" checked={t.aberto} onChange={(e) => turno(i, { aberto: e.target.checked })} />Aberta</label>
                  <input type="time" aria-label={`${nome}, abre às`} className="campo algarismos min-w-0" disabled={!t.aberto} value={t.abre} aria-invalid={Boolean(erro)} onChange={(e) => turno(i, { abre: e.target.value })} />
                  <span aria-hidden="true">às</span>
                  <input type="time" aria-label={`${nome}, fecha às`} className="campo algarismos min-w-0" disabled={!t.aberto} value={t.fecha} aria-invalid={Boolean(erro)} onChange={(e) => turno(i, { fecha: e.target.value })} />
                </div>
                {erro && <p role="alert" className="mt-1.5 font-semibold text-vermelho-2">{erro}</p>}
              </fieldset>
            );
          })}
        </div>
      </section>

      <section className="lg:col-span-2">
        <h2 className="titulo mb-4 text-[1.625rem]">Morada</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo id={`${id}-rua`} etiqueta="Rua" erro={erros.morada}>
            <input id={`${id}-rua`} className="campo" maxLength={80} aria-invalid={Boolean(erros.morada)} aria-describedby={erros.morada ? `${id}-rua-erro` : undefined} value={dados.morada.linhas[0] ?? ""} onChange={(e) => linha(0, e.target.value)} />
          </Campo>
          <Campo id={`${id}-bairro`} etiqueta="Bairro e cidade">
            <input id={`${id}-bairro`} className="campo" maxLength={80} value={dados.morada.linhas[1] ?? ""} onChange={(e) => linha(1, e.target.value)} />
          </Campo>
          <Campo id={`${id}-ponto`} etiqueta="Ponto de referência" opcional ajuda="Aparece em letras grandes na página inicial." className="sm:col-span-2">
            <input id={`${id}-ponto`} className="campo" maxLength={80} aria-describedby={`${id}-ponto-ajuda`} value={dados.morada.referencia} onChange={(e) => setDados((d) => ({ ...d, morada: { ...d.morada, referencia: e.target.value } }))} />
          </Campo>
        </div>
      </section>

      <div className="flex flex-wrap gap-2.5 lg:col-span-2">
        <button type="submit" className="botao botao-vermelho">Guardar contactos</button>
        <button type="button" className="botao botao-contorno" onClick={() => descarregarJson("loja.json", loja)}><Icone nome="exportar" className="size-5" />Exportar loja.json</button>
      </div>
    </form>
  );
}
