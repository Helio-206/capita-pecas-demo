"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { esquemaLoja, type Loja } from "@/dominio/esquemas";
import { mesmosDados } from "@/dominio/rascunho";
import { lerTelefone } from "@/dominio/telefone";
import { mudarLoja } from "@/estado/rascunho";
import { Campo } from "../Campo";
import { Icone } from "../Icone";
import { descarregarJson } from "./ficheiros";

type Turno = { dias: number[]; aberto: boolean; /** A loja disse mesmo que não abre. */ encerra: boolean; abre: string; fecha: string };
const GRUPOS = [{ nome: "Segunda a sexta", dias: [1, 2, 3, 4, 5] }, { nome: "Sábado", dias: [6] }, { nome: "Domingo", dias: [0] }];

const turnosDe = (loja: Loja): Turno[] => GRUPOS.map(({ dias }) => {
  const t = loja.horario.find((h) => h.dias.includes(dias[0]!));
  return { dias, aberto: Boolean(t), encerra: Boolean(loja.encerra?.includes(dias[0]!)), abre: t?.abre ?? "08:00", fecha: t?.fecha ?? "13:00" };
});
/** "+244 923 000 111" passa a "923 000 111". O que não der para ler fica como está, para se emendar. */
const acertar = (numero: string) => lerTelefone(numero) ?? numero;

export function FormularioLoja({ loja, aoImportar }: { loja: Loja; aoImportar: () => void }) {
  const id = useId();
  const formulario = useRef<HTMLFormElement>(null);
  const [origem, setOrigem] = useState(loja);
  const [dados, setDados] = useState(loja);
  const [turnos, setTurnos] = useState(() => turnosDe(loja));
  const [erros, setErros] = useState<Record<string, string>>({});

  // Repor, desfazer ou importar muda os contactos por fora: o formulário passa a mostrar esses.
  if (origem !== loja) {
    setOrigem(loja);
    if (!mesmosDados(origem, loja)) { setDados(loja); setTurnos(turnosDe(loja)); setErros({}); }
  }

  /** Confere, guarda neste navegador e devolve o que ficou. Com erros, leva ao primeiro e devolve null. */
  function guardar(texto: string): Loja | null {
    const encerra = turnos.filter((t) => t.encerra && !t.aberto).flatMap((t) => t.dias);
    const nova = {
      ...dados,
      telefones: dados.telefones.map((t) => ({ ...t, numero: acertar(t.numero) })),
      morada: { linhas: dados.morada.linhas.map((l) => l.trim()).filter(Boolean), referencia: dados.morada.referencia.trim(), mapa: dados.morada.mapa.trim() },
      horario: turnos.filter((t) => t.aberto).map(({ dias, abre, fecha }) => ({ dias, abre, fecha })),
      encerra: encerra.length ? encerra : undefined,
    };
    const r = esquemaLoja.safeParse(nova);
    const novos: Record<string, string> = {};
    if (!r.success) {
      for (const { path: [raiz, segundo], message } of r.error.issues) {
        if (raiz === "horario") novos[`horario.${turnos.indexOf(turnos.filter((t) => t.aberto)[Number(segundo)]!)}`] ??= message;
        else novos[raiz === "telefones" ? `telefones.${String(segundo)}` : raiz === "morada" && segundo === "mapa" ? "mapa" : String(raiz)] ??= message;
      }
    }
    setErros(novos);
    if (!r.success) {
      requestAnimationFrame(() => formulario.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return null;
    }
    return mudarLoja(r.data, texto) ? r.data : null;
  }

  const submeter = (e: FormEvent) => { e.preventDefault(); guardar("Contactos guardados neste navegador"); };
  const exportar = () => {
    const pronta = guardar("Contactos guardados e exportados");
    if (pronta) descarregarJson("loja.json", pronta);
  };

  const turno = (i: number, parte: Partial<Turno>) => setTurnos((ts) => ts.map((t, j) => (j === i ? { ...t, ...parte } : t)));
  const telefone = (i: number, numero: string) => setDados((d) => ({ ...d, telefones: d.telefones.map((x, j) => (j === i ? { ...x, numero } : x)) }));
  const morada = (parte: Partial<Loja["morada"]>) => setDados((d) => ({ ...d, morada: { ...d.morada, ...parte } }));
  const linha = (i: number, texto: string) => morada({ linhas: [0, 1].map((j) => (j === i ? texto : (dados.morada.linhas[j] ?? ""))) });

  return (
    <form ref={formulario} noValidate onSubmit={submeter} className="grid grid-cols-1 max-w-4xl gap-x-12 gap-y-10 lg:grid-cols-2">
      <section>
        <h2 className="titulo mb-4 text-[1.625rem]">Telefones</h2>
        <div className="grid grid-cols-1 gap-5">
          {dados.telefones.map((t, i) => {
            const erro = erros[`telefones.${i}`];
            return (
              <div key={i}>
                <Campo id={`${id}-tel-${i}`} etiqueta={`Telefone ${i + 1}`} erro={erro}>
                  <input id={`${id}-tel-${i}`} className="campo algarismos" inputMode="tel" autoComplete="off" maxLength={24} aria-invalid={Boolean(erro)} aria-describedby={erro ? `${id}-tel-${i}-erro` : undefined} value={t.numero} onChange={(e) => telefone(i, e.target.value)} onBlur={() => telefone(i, acertar(t.numero))} />
                </Campo>
                <label className="mt-1 flex min-h-11 cursor-pointer items-center gap-3">
                  <input type="radio" name={`${id}-whatsapp`} className="size-5.5 accent-vermelho" checked={t.whatsapp} onChange={() => setDados((d) => ({ ...d, telefones: d.telefones.map((x, j) => ({ ...x, whatsapp: j === i })) }))} />
                  Recebe os pedidos no WhatsApp
                </label>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="titulo mb-4 text-[1.625rem]">Horário</h2>
        <div className="grid grid-cols-1 gap-4">
          {turnos.map((t, i) => {
            const nome = GRUPOS[i]!.nome;
            const erro = erros[`horario.${i}`];
            return (
              <fieldset key={nome}>
                <legend className="mb-1 font-semibold">{nome}</legend>
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-x-3 sm:grid-cols-[6rem_1fr_auto_1fr]">
                  <label className="col-span-3 flex min-h-11 cursor-pointer items-center gap-2.5 sm:col-span-1"><input type="checkbox" className="size-5.5 accent-vermelho" checked={t.aberto} onChange={(e) => turno(i, { aberto: e.target.checked, encerra: !e.target.checked })} />Aberta</label>
                  <input type="time" aria-label={`${nome}, abre às`} className="campo algarismos min-w-0" disabled={!t.aberto} value={t.abre} aria-invalid={Boolean(erro)} onChange={(e) => turno(i, { abre: e.target.value })} />
                  <span aria-hidden="true">às</span>
                  <input type="time" aria-label={`${nome}, fecha às`} className="campo algarismos min-w-0" disabled={!t.aberto} value={t.fecha} aria-invalid={Boolean(erro)} onChange={(e) => turno(i, { fecha: e.target.value })} />
                </div>
                {!t.aberto && (
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 text-[0.9375rem] text-tinta-2">
                    No site aparece “{t.encerra ? "Fechado" : "Não publicado"}”.
                    {!t.encerra && <button type="button" className="ligacao min-h-11 text-tinta" onClick={() => turno(i, { encerra: true })}>Pôr “Fechado”</button>}
                  </p>
                )}
                {erro && <p role="alert" className="mt-1.5 font-semibold text-vermelho-2"><span className="inline-block first-letter:uppercase">{erro}</span></p>}
              </fieldset>
            );
          })}
        </div>
      </section>

      <section className="lg:col-span-2">
        <h2 className="titulo mb-4 text-[1.625rem]">Morada</h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:gap-x-12">
          <Campo id={`${id}-rua`} etiqueta="Rua" erro={erros.morada}>
            <input id={`${id}-rua`} className="campo" maxLength={80} aria-invalid={Boolean(erros.morada)} aria-describedby={erros.morada ? `${id}-rua-erro` : undefined} value={dados.morada.linhas[0] ?? ""} onChange={(e) => linha(0, e.target.value)} />
          </Campo>
          <Campo id={`${id}-bairro`} etiqueta="Bairro e cidade">
            <input id={`${id}-bairro`} className="campo" maxLength={80} value={dados.morada.linhas[1] ?? ""} onChange={(e) => linha(1, e.target.value)} />
          </Campo>
          <Campo id={`${id}-ponto`} etiqueta="Ponto de referência" opcional ajuda="Aparece em letras grandes na página inicial.">
            <input id={`${id}-ponto`} className="campo" maxLength={80} aria-describedby={`${id}-ponto-ajuda`} value={dados.morada.referencia} onChange={(e) => morada({ referencia: e.target.value })} />
          </Campo>
          <Campo id={`${id}-mapa`} etiqueta="Ligação do mapa" ajuda="No Google Maps, abra a loja, toque em Partilhar e cole aqui a ligação." erro={erros.mapa}>
            <input id={`${id}-mapa`} className="campo" type="url" inputMode="url" autoComplete="off" maxLength={400} aria-invalid={Boolean(erros.mapa)} aria-describedby={`${id}-mapa-ajuda${erros.mapa ? ` ${id}-mapa-erro` : ""}`} value={dados.morada.mapa} onChange={(e) => morada({ mapa: e.target.value })} />
          </Campo>
        </div>
      </section>

      <div className="flex flex-wrap gap-2.5 lg:col-span-2">
        <button type="submit" className="botao botao-vermelho">Guardar contactos</button>
        <button type="button" className="botao botao-contorno" onClick={exportar}><Icone nome="exportar" className="size-5" />Exportar contactos</button>
        <button type="button" className="botao botao-contorno" onClick={aoImportar}><Icone nome="importar" className="size-5" />Importar</button>
      </div>
    </form>
  );
}
