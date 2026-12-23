import { describe, expect, test } from "vitest";
import { estadoLoja, feriado, resumoHorario } from "./horario";

const horario = [
  { dias: [1, 2, 3, 4, 5], abre: "08:00", fecha: "16:00" },
  { dias: [6], abre: "08:00", fecha: "15:00" },
];
// Luanda está sempre uma hora à frente de UTC.
const em = (iso: string) => estadoLoja(horario, new Date(iso));

describe("estadoLoja (hora de Luanda)", () => {
  test("a meio de quarta-feira está aberta e diz quando fecha", () => {
    expect(em("2026-12-23T10:00:00Z")).toMatchObject({ aberta: true, texto: "Aberto agora, fecha às 16:00" });
  });
  test("usa a hora de Luanda e não a do telemóvel: 07:30 UTC já são 08:30", () => {
    expect(em("2026-12-23T07:30:00Z").aberta).toBe(true);
  });
  test("fecha às 16:00 em ponto", () => {
    expect(em("2026-12-23T14:59:00Z").aberta).toBe(true);
    expect(em("2026-12-23T15:00:00Z").aberta).toBe(false);
  });
  test("na última meia hora avisa que está quase a fechar", () => {
    expect(em("2026-12-23T14:40:00Z").texto).toBe("Fecha daqui a 20 minutos");
    expect(em("2026-12-23T14:59:00Z").texto).toBe("Fecha daqui a 1 minuto");
  });
  test("de madrugada diz que abre hoje", () => {
    expect(em("2026-12-23T05:00:00Z").texto).toBe("Fechado agora, abre hoje às 08:00");
  });
  test("depois do fecho diz que abre amanhã", () => {
    expect(em("2026-12-23T18:00:00Z").texto).toBe("Fechado agora, abre amanhã às 08:00");
  });
  test("ao sábado fecha às 15:00 e só volta a abrir na segunda-feira", () => {
    expect(em("2026-12-26T13:00:00Z").texto).toBe("Aberto agora, fecha às 15:00");
    expect(em("2026-12-26T14:30:00Z").texto).toBe("Fechado agora, abre na segunda-feira às 08:00");
  });
  test("ao domingo diz que abre amanhã, segunda", () => {
    expect(em("2026-12-27T12:00:00Z").texto).toBe("Fechado agora, abre amanhã às 08:00");
  });
  test("sem horário preenchido não inventa nada", () => {
    expect(estadoLoja([], new Date("2026-12-23T10:00:00Z"))).toEqual({ aberta: false, texto: "Horário por confirmar" });
  });
});

describe("feriados nacionais (Lei 10/11, com a redacção da Lei 11/18)", () => {
  test.each([
    ["2027-01-01", "Ano Novo"], ["2027-02-04", "Início da Luta Armada"], ["2027-03-08", "Dia da Mulher"], ["2027-03-23", "Libertação da África Austral"],
    ["2027-04-04", "Paz e Reconciliação"], ["2027-05-01", "Dia do Trabalhador"], ["2027-09-17", "Dia do Herói Nacional"], ["2026-11-02", "Finados"],
    ["2026-11-11", "Independência"], ["2026-12-25", "Natal"],
    ["2026-02-17", "Carnaval"], ["2027-02-09", "Carnaval"], ["2028-02-29", "Carnaval"],
    ["2026-04-03", "Sexta-feira Santa"], ["2027-03-26", "Sexta-feira Santa"], ["2028-04-14", "Sexta-feira Santa"],
  ])("%s é %s", (dia, nome) => {
    expect(feriado(new Date(`${dia}T10:00:00Z`))).toBe(nome);
  });
  test("os outros dias não são feriado, e conta a data de Luanda", () => {
    expect(feriado(new Date("2026-12-23T10:00:00Z"))).toBeNull();
    expect(feriado(new Date("2026-12-24T22:30:00Z"))).toBeNull();
    expect(feriado(new Date("2026-12-24T23:30:00Z"))).toBe("Natal");
  });
  test("num feriado não promete que está aberta: diz para ligar", () => {
    expect(em("2026-12-25T10:00:00Z")).toEqual({ aberta: false, texto: "Hoje é feriado, ligue antes de ir" });
    expect(em("2026-12-25T05:00:00Z").texto).toBe("Hoje é feriado, ligue antes de ir");
  });
  test("na véspera também avisa, em vez de dizer a que horas abre", () => {
    expect(em("2026-12-24T18:00:00Z").texto).toBe("Fechado agora. Amanhã é feriado, ligue antes de ir");
    expect(em("2027-03-06T18:00:00Z").texto).toBe("Fechado agora. Segunda-feira é feriado, ligue antes de ir");
  });
  test("um feriado num dia em que a loja não abre não muda nada", () => {
    expect(em("2027-04-04T10:00:00Z").texto).toBe("Fechado agora, abre amanhã às 08:00");
  });
});

describe("resumoHorario", () => {
  test("escreve os dias por extenso e aponta o que não está publicado", () => {
    expect(resumoHorario(horario)).toEqual([
      { dias: "Segunda a sexta", horas: "08:00 às 16:00" },
      { dias: "Sábado", horas: "08:00 às 15:00" },
      { dias: "Domingo", horas: "Não publicado" },
    ]);
  });
  test("um dia em que a loja diz que não abre fica como fechado", () => {
    expect(resumoHorario(horario.slice(0, 1), [6]).slice(1)).toEqual([{ dias: "Sábado", horas: "Fechado" }, { dias: "Domingo", horas: "Não publicado" }]);
    expect(resumoHorario(horario.slice(0, 1), [6, 0]).slice(1)).toEqual([{ dias: "Sábado e domingo", horas: "Fechado" }]);
  });
});
