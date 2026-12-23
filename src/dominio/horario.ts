export type Turno = { dias: number[]; abre: string; fecha: string };
export type EstadoLoja = { aberta: boolean; texto: string };

const DIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const POR_EXTENSO = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];
const NO_DIA = ["no domingo", "na segunda-feira", "na terça-feira", "na quarta-feira", "na quinta-feira", "na sexta-feira", "no sábado"];
const minutos = (hora: string) => Number(hora.slice(0, 2)) * 60 + Number(hora.slice(3));

const HORA = 60 * 60 * 1000;
/** Luanda está em UTC+1 todo o ano. O relógio da loja, seja qual for o fuso do telemóvel. */
const emLuanda = (agora: Date) => new Date(agora.getTime() + HORA);

/** Feriados nacionais de data fixa: Lei 10/11, com a redacção da Lei 11/18. */
const FERIADOS: Record<string, string> = {
  "01-01": "Ano Novo", "02-04": "Início da Luta Armada", "03-08": "Dia da Mulher", "03-23": "Libertação da África Austral", "04-04": "Paz e Reconciliação",
  "05-01": "Dia do Trabalhador", "09-17": "Dia do Herói Nacional", "11-02": "Finados", "11-11": "Independência", "12-25": "Natal",
};

/** Domingo de Páscoa no calendário gregoriano (algoritmo de Meeus, Jones e Butcher). */
function pascoa(ano: number): number {
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return Date.UTC(ano, Math.floor(n / 31) - 1, (n % 31) + 1);
}

/** O nome do feriado nacional nesse dia, em Luanda, ou null. */
export function feriado(agora: Date): string | null {
  const luanda = emLuanda(agora);
  const fixo = FERIADOS[luanda.toISOString().slice(5, 10)];
  if (fixo) return fixo;
  const dias = Math.round((Date.UTC(luanda.getUTCFullYear(), luanda.getUTCMonth(), luanda.getUTCDate()) - pascoa(luanda.getUTCFullYear())) / (24 * HORA));
  return dias === -47 ? "Carnaval" : dias === -2 ? "Sexta-feira Santa" : null;
}

/** A loja não publicou o que faz nos feriados: nesses dias o site não promete nada e manda ligar. */
export function estadoLoja(horario: Turno[], agora: Date): EstadoLoja {
  const luanda = emLuanda(agora);
  const dia = luanda.getUTCDay();
  const minuto = luanda.getUTCHours() * 60 + luanda.getUTCMinutes();
  const turno = (d: number) => horario.find((t) => t.dias.includes(d));

  const hoje = turno(dia);
  if (hoje && feriado(agora)) return { aberta: false, texto: "Hoje é feriado, ligue antes de ir" };
  if (hoje && minuto >= minutos(hoje.abre) && minuto < minutos(hoje.fecha)) {
    const falta = minutos(hoje.fecha) - minuto;
    if (falta <= 30) return { aberta: true, texto: `Fecha daqui a ${falta} ${falta === 1 ? "minuto" : "minutos"}` };
    return { aberta: true, texto: `Aberto agora, fecha às ${hoje.fecha}` };
  }
  if (hoje && minuto < minutos(hoje.abre)) return { aberta: false, texto: `Fechado agora, abre hoje às ${hoje.abre}` };

  for (let passo = 1; passo <= 7; passo++) {
    const seguinte = (dia + passo) % 7;
    const abertura = turno(seguinte);
    if (abertura && feriado(new Date(agora.getTime() + passo * 24 * HORA))) return { aberta: false, texto: `Fechado agora. ${passo === 1 ? "Amanhã" : POR_EXTENSO[seguinte]} é feriado, ligue antes de ir` };
    if (abertura) return { aberta: false, texto: `Fechado agora, abre ${passo === 1 ? "amanhã" : NO_DIA[seguinte]} às ${abertura.abre}` };
  }
  return { aberta: false, texto: "Horário por confirmar" };
}

/** Horário por extenso, de segunda a domingo. Só diz "Fechado" nos dias em que a loja disse que não abre. */
export function resumoHorario(horario: Turno[], encerra: number[] = []): { dias: string; horas: string }[] {
  const linhas: { inicio: number; fim: number; dias: number; horas: string }[] = [];
  for (const dia of [1, 2, 3, 4, 5, 6, 0]) {
    const turno = horario.find((t) => t.dias.includes(dia));
    const horas = turno ? `${turno.abre} às ${turno.fecha}` : encerra.includes(dia) ? "Fechado" : "Não publicado";
    const ultima = linhas.at(-1);
    if (ultima?.horas === horas) { ultima.fim = dia; ultima.dias++; }
    else linhas.push({ inicio: dia, fim: dia, dias: 1, horas });
  }
  return linhas.map(({ inicio, fim, dias, horas }) => ({ dias: dias === 1 ? DIAS[inicio]! : `${DIAS[inicio]} ${dias === 2 ? "e" : "a"} ${DIAS[fim]!.toLowerCase()}`, horas }));
}
