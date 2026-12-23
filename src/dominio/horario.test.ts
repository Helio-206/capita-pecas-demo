import { describe, expect, test } from "vitest";
import { estadoLoja, resumoHorario } from "./horario";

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

describe("resumoHorario", () => {
  test("escreve os dias por extenso e aponta o que não está publicado", () => {
    expect(resumoHorario(horario)).toEqual([
      { dias: "Segunda a sexta", horas: "08:00 às 16:00" },
      { dias: "Sábado", horas: "08:00 às 15:00" },
      { dias: "Domingo", horas: "Não publicado" },
    ]);
  });
});
