import type { Produto } from "./esquemas";

const data = new Intl.DateTimeFormat("pt-PT", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
/** 2026-11-13 → "13 de Novembro de 2026" */
export const porExtenso = (iso: string) => data.format(new Date(`${iso}T12:00:00Z`)).replace(/ de (\p{L})/u, (_, l: string) => ` de ${l.toUpperCase()}`);

/** Diz sem rodeios o que é real e o que é exemplo em cada artigo. */
export function notaDeOrigem({ origem, preco, precoPublicadoEm, imagens }: Pick<Produto, "origem" | "preco" | "precoPublicadoEm" | "imagens">): string {
  // Uma fotografia carregada na administração (data:) é da própria loja.
  const imagem = imagens[0] && !imagens[0].startsWith("data:") ? " A imagem é ilustrativa." : "";
  if (origem === "publicado") {
    return preco === null
      ? `Artigo publicado pela Capita. O preço e o stock estão por confirmar.${imagem}`
      : `Artigo e preço publicados pela Capita${precoPublicadoEm ? ` a ${porExtenso(precoPublicadoEm)}` : ""}. Confirme se o preço ainda está em vigor.${imagem}`;
  }
  return origem === "anunciado"
    ? `Artigo de exemplo. A Capita anuncia este tipo de peça nas suas redes, mas a referência é inventada e o preço e o stock estão por confirmar.${imagem}`
    : `Artigo de exemplo. Falta confirmar com a Capita se vende este tipo de peça. A referência é inventada.${imagem}`;
}
