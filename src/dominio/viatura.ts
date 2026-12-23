import * as z from "zod/mini";
import { normalizar } from "./texto";

export const esquemaViatura = z.object({
  marca: z.string().check(z.maxLength(40)),
  modelo: z.string().check(z.maxLength(40)),
  ano: z.string().check(z.maxLength(4)),
  motor: z.enum(["", "gasolina", "gasóleo"]),
  chassi: z.string().check(z.maxLength(17)),
});
export type Viatura = z.infer<typeof esquemaViatura>;
export type Marca = { nome: string; modelos: string[] };

export const viaturaVazia: Viatura = { marca: "", modelo: "", ano: "", motor: "", chassi: "" };
export const ANO_MINIMO = 1970;

export function nomeViatura(v: Pick<Viatura, "marca" | "modelo" | "ano">): string {
  return [v.marca, v.modelo, v.ano].map((p) => p.trim()).filter(Boolean).join(" ");
}

export function textoViatura(v: Viatura): string {
  return [nomeViatura(v), v.motor].filter(Boolean).join(", ");
}

export function viaturaCompleta(v: Viatura, hoje = new Date()): boolean {
  return Boolean(v.marca.trim() && v.modelo.trim() && validarAno(v.ano, hoje) === null);
}

/** Devolve a explicação do erro, ou null quando o ano é aceitável. */
export function validarAno(ano: string, hoje: Date): string | null {
  const maximo = hoje.getFullYear() + 1;
  if (!/^\d{4}$/.test(ano)) return "Escreva o ano com quatro algarismos, por exemplo 2016.";
  if (Number(ano) < ANO_MINIMO || Number(ano) > maximo) return `O ano tem de estar entre ${ANO_MINIMO} e ${maximo}.`;
  return null;
}

export type PesquisaLida = { termos: string; viatura: Pick<Viatura, "marca" | "modelo" | "ano"> | null };

/** Modelos que ao balcão são outra coisa: "escape" é a peça, a não ser que venha logo a seguir à marca. */
const TAMBEM_SAO_PECAS = new Set(["escape"]);

/** "pastilhas hilux 2015" → procura "pastilhas" e percebe que a viatura é uma Toyota Hilux de 2015. */
export function interpretarPesquisa(pesquisa: string, marcas: Marca[]): PesquisaLida {
  const originais = pesquisa.trim().split(/\s+/);
  const soltas = originais.map((p) => normalizar(p).replace(/[,.;]+$/, ""));
  const usadas = new Set<number>();

  const localizar = (nome: string): number[] | null => {
    const alvo = normalizar(nome).split(" ");
    for (let i = 0; i + alvo.length <= soltas.length; i++) {
      if (alvo.every((p, k) => soltas[i + k] === p)) return alvo.map((_, k) => i + k);
    }
    return null;
  };

  let marca = "";
  for (const m of marcas) {
    const onde = localizar(m.nome);
    if (onde) { marca = m.nome; onde.forEach((i) => usadas.add(i)); break; }
  }

  const candidatos = marcas
    .filter((m) => !marca || m.nome === marca)
    .flatMap((m) => m.modelos.map((modelo) => ({ marca: m.nome, modelo })))
    // Um modelo como "206" ou "X5" sozinho pode ser outra coisa: só conta com a marca escrita.
    .filter((c) => marca || !/^\d+$|^.{1,2}$/.test(c.modelo))
    .sort((a, b) => b.modelo.length - a.modelo.length);
  let modelo = "";
  for (const c of candidatos) {
    const onde = localizar(c.modelo);
    if (onde && (!TAMBEM_SAO_PECAS.has(normalizar(c.modelo)) || usadas.has(onde[0]! - 1))) { marca = c.marca; modelo = c.modelo; onde.forEach((i) => usadas.add(i)); break; }
  }

  if (!marca) return { termos: pesquisa.trim(), viatura: null };
  const indiceAno = soltas.findIndex((p, i) => !usadas.has(i) && /^(19[7-9]\d|20\d\d)$/.test(p));
  if (indiceAno >= 0) usadas.add(indiceAno);
  return {
    termos: originais.filter((_, i) => !usadas.has(i)).join(" "),
    viatura: { marca, modelo, ano: indiceAno >= 0 ? soltas[indiceAno]! : "" },
  };
}

/** "suzuki CELERIO" → "Suzuki Celerio". O que não está na lista fica como foi escrito. */
export function acertarNomes(v: Viatura, marcas: Marca[]): Viatura {
  const marca = marcas.find((m) => normalizar(m.nome) === normalizar(v.marca));
  const modelo = marca?.modelos.find((m) => normalizar(m) === normalizar(v.modelo));
  return { ...v, marca: marca?.nome ?? v.marca.trim(), modelo: modelo ?? v.modelo.trim() };
}
