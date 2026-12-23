import type { Produto } from "@/dominio/esquemas";

const data = new Intl.DateTimeFormat("pt-PT", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
/** 2026-11-13 → "13 de Novembro de 2026" */
export const porExtenso = (iso: string) => data.format(new Date(`${iso}T12:00:00Z`)).replace(/ de (\p{L})/u, (_, l: string) => ` de ${l.toUpperCase()}`);

/** Diz sem rodeios o que é real e o que é exemplo em cada artigo. */
export function NotaDeOrigem({ produto, className = "" }: { produto: Produto; className?: string }) {
  const texto =
    produto.origem === "publicado"
      ? `Artigo e preço publicados pela Capita${produto.precoPublicadoEm ? ` a ${porExtenso(produto.precoPublicadoEm)}` : ""}. Confirme se o preço ainda está em vigor. A imagem é ilustrativa.`
      : produto.origem === "anunciado"
        ? "Artigo de exemplo. A Capita anuncia este tipo de peça nas suas redes, mas a referência é inventada e o preço e o stock estão por confirmar. A imagem é ilustrativa."
        : "Artigo de exemplo. Falta confirmar com a Capita se vende este tipo de peça. A referência é inventada e a imagem é ilustrativa.";
  return <p className={`border-l-4 border-linha pl-3.5 text-[0.9375rem] leading-snug text-tinta-2 ${className}`}>{texto}</p>;
}
