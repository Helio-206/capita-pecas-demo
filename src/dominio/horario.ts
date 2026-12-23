export type Turno = { dias: number[]; abre: string; fecha: string };
export type EstadoLoja = { aberta: boolean; texto: string };

const DIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const NO_DIA = ["no domingo", "na segunda-feira", "na terça-feira", "na quarta-feira", "na quinta-feira", "na sexta-feira", "no sábado"];
const minutos = (hora: string) => Number(hora.slice(0, 2)) * 60 + Number(hora.slice(3));

/** Dia da semana e minutos do dia em Luanda (UTC+1 todo o ano), seja qual for o fuso do telemóvel. */
function agoraEmLuanda(agora: Date) {
  const luanda = new Date(agora.getTime() + 60 * 60 * 1000);
  return { dia: luanda.getUTCDay(), minuto: luanda.getUTCHours() * 60 + luanda.getUTCMinutes() };
}

export function estadoLoja(horario: Turno[], agora: Date): EstadoLoja {
  const { dia, minuto } = agoraEmLuanda(agora);
  const turno = (d: number) => horario.find((t) => t.dias.includes(d));

  const hoje = turno(dia);
  if (hoje && minuto >= minutos(hoje.abre) && minuto < minutos(hoje.fecha)) {
    const falta = minutos(hoje.fecha) - minuto;
    if (falta <= 30) return { aberta: true, texto: `Fecha daqui a ${falta} ${falta === 1 ? "minuto" : "minutos"}` };
    return { aberta: true, texto: `Aberto agora, fecha às ${hoje.fecha}` };
  }
  if (hoje && minuto < minutos(hoje.abre)) return { aberta: false, texto: `Fechado agora, abre hoje às ${hoje.abre}` };

  for (let passo = 1; passo <= 7; passo++) {
    const seguinte = (dia + passo) % 7;
    const abertura = turno(seguinte);
    if (abertura) return { aberta: false, texto: `Fechado agora, abre ${passo === 1 ? "amanhã" : NO_DIA[seguinte]} às ${abertura.abre}` };
  }
  return { aberta: false, texto: "Horário por confirmar" };
}

/** Horário por extenso, de segunda a domingo. Os dias sem dados ficam marcados como não publicados. */
export function resumoHorario(horario: Turno[]): { dias: string; horas: string }[] {
  const linhas: { inicio: number; fim: number; horas: string }[] = [];
  for (const dia of [1, 2, 3, 4, 5, 6, 0]) {
    const turno = horario.find((t) => t.dias.includes(dia));
    const horas = turno ? `${turno.abre} às ${turno.fecha}` : "Não publicado";
    const ultima = linhas.at(-1);
    if (ultima?.horas === horas) ultima.fim = dia;
    else linhas.push({ inicio: dia, fim: dia, horas });
  }
  return linhas.map(({ inicio, fim, horas }) => ({ dias: inicio === fim ? DIAS[inicio]! : `${DIAS[inicio]} a ${DIAS[fim]!.toLowerCase()}`, horas }));
}
