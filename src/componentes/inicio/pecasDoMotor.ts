import catalogo from "#dados/catalogo.json";
import { paginaDaPeca } from "@/dominio/catalogo";
import motor from "@/gerado/motor.json";

/** Quanto o motor abre (1 = o máximo desenhado). */
export const ABERTURA = 0.86;

type Lado = "esquerda" | "direita";
export type PecaDoMotor = {
  nome: string;
  href: string;
  camadas: string[];
  /** Ponto da peça para onde a chamada aponta, no palco de 640 por 800, com o motor fechado. */
  ponto: [number, number];
  lado: Lado;
  /** Altura do número na margem, já com o motor aberto. */
  altura: number;
  /** Raio da engrenagem que a abraça e se passa por trás de tudo ou só por trás desta peça. */
  anel: { raio: number; porTras: "tudo" | "peca"; x?: number; y?: number };
};

const peca = (id: string, categoria: string) => paginaDaPeca(catalogo.produtos, { id, categoria });

export const PECAS_DO_MOTOR: PecaDoMotor[] = [
  { nome: "Bobines e velas", href: "/catalogo/electrico-ignicao/?tipo=ignicao", camadas: ["bobines"], ponto: [424, 132], lado: "direita", altura: -330, anel: { raio: 150, porTras: "tudo", y: 20 } },
  { nome: "Tampa das válvulas", href: peca("tampa-valvulas", "motor-por-dentro"), camadas: ["tampa", "tampa-frente"], ponto: [132, 210], lado: "esquerda", altura: -200, anel: { raio: 170, porTras: "tudo" } },
  { nome: "Cabeça do motor", href: peca("cabeca-motor", "motor-por-dentro"), camadas: ["cabeca", "cabeca-frente"], ponto: [100, 270], lado: "esquerda", altura: -50, anel: { raio: 185, porTras: "tudo" } },
  { nome: "Colector de admissão", href: peca("colector-admissao", "filtros-combustivel"), camadas: ["admissao"], ponto: [490, 290], lado: "direita", altura: -10, anel: { raio: 185, porTras: "peca" } },
  { nome: "Junta da cabeça", href: peca("junta-cabeca", "motor-por-dentro"), camadas: ["junta"], ponto: [130, 334], lado: "esquerda", altura: 90, anel: { raio: 150, porTras: "tudo" } },
  { nome: "Pistões e bielas", href: peca("pistao-biela", "motor-por-dentro"), camadas: ["pistoes"], ponto: [440, 312], lado: "direita", altura: 170, anel: { raio: 175, porTras: "tudo", y: -40 } },
  { nome: "Correia de distribuição", href: peca("kit-distribuicao", "distribuicao"), camadas: ["distribuicao"], ponto: [66, 260], lado: "esquerda", altura: 270, anel: { raio: 165, porTras: "tudo", x: 62, y: -6 } },
  { nome: "Bloco do motor", href: peca("bloco-motor", "motor-por-dentro"), camadas: ["bloco", "bloco-frente"], ponto: [500, 330], lado: "direita", altura: 330, anel: { raio: 235, porTras: "tudo" } },
  { nome: "Alternador", href: peca("alternador", "electrico-ignicao"), camadas: ["alternador"], ponto: [172, 548], lado: "esquerda", altura: 480, anel: { raio: 135, porTras: "peca" } },
  { nome: "Filtro de óleo", href: peca("filtro-oleo", "filtros-combustivel"), camadas: ["filtro"], ponto: [505, 520], lado: "direita", altura: 480, anel: { raio: 110, porTras: "peca" } },
  { nome: "Cambota", href: peca("cambota", "motor-por-dentro"), camadas: ["cambota", "cambota-frente"], ponto: [232, 570], lado: "esquerda", altura: 610, anel: { raio: 160, porTras: "peca" } },
  { nome: "Volante e embraiagem", href: peca("kit-embraiagem", "transmissao"), camadas: ["volante", "embraiagem"], ponto: [541, 440], lado: "direita", altura: 640, anel: { raio: 165, porTras: "tudo", x: -34, y: 10 } },
  { nome: "Correia do alternador", href: peca("correia-auxiliar", "distribuicao"), camadas: ["polia"], ponto: [52, 560], lado: "esquerda", altura: 730, anel: { raio: 120, porTras: "tudo", x: 22 } },
  { nome: "Cárter", href: peca("carter", "motor-por-dentro"), camadas: ["carter"], ponto: [470, 640], lado: "direita", altura: 800, anel: { raio: 165, porTras: "tudo", y: -62 } },
];

export type Camada = (typeof motor.camadas)[number];
export const camada = (id: string): Camada | undefined => motor.camadas.find((c) => c.id === id);

/** Colunas dos números, à esquerda e à direita do motor. */
export const MARGEM_CHAMADAS = { esquerda: -88, direita: 728 } as const;

/** Caixa do motor aberto com as chamadas, para caber sempre no ecrã. */
export const CAIXA_ABERTA = (() => {
  let [x0, y0, x1, y1] = [MARGEM_CHAMADAS.esquerda - 34, Infinity, MARGEM_CHAMADAS.direita + 34, -Infinity];
  for (const c of motor.camadas) {
    x0 = Math.min(x0, c.x + c.dx * ABERTURA);
    y0 = Math.min(y0, c.y + c.dy * ABERTURA);
    x1 = Math.max(x1, c.x + c.w + c.dx * ABERTURA);
    y1 = Math.max(y1, c.y + c.h + c.dy * ABERTURA);
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
})();

export type Anel = { x: number; y: number; raio: number; plano: number };

/** A engrenagem abraça a peça escolhida, como no logótipo abraça o nome. */
export function anelDe(peca: PecaDoMotor): Anel {
  const c = camada(peca.camadas[0]!);
  if (!c) return ANEL_FECHADO;
  const { raio, porTras, x = 0, y = 0 } = peca.anel;
  return { x: c.x + c.w / 2 + c.dx * ABERTURA + x, y: c.y + c.h / 2 + c.dy * ABERTURA + y, raio, plano: porTras === "tudo" ? 0 : motor.camadas.indexOf(c) * 2 + 1 };
}

/** Com o motor fechado, abraça-o inteiro. */
export const ANEL_FECHADO: Anel = { x: 330, y: 392, raio: 300, plano: 0 };
