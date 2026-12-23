import imagens from "@/gerado/imagens.json";
import { Icone } from "@/componentes/Icone";
import { ficheiro } from "@/caminho";

type Registo = Record<string, { largura: number; altura: number; larguras: number[] }>;
const registo = imagens as Registo;

export const nomesDeImagens = Object.keys(registo);
/** Uma imagem é um nome da biblioteca ou uma fotografia carregada na administração (data:). */
export const imagemExiste = (nome: string) => nome.startsWith("data:image/") || nome in registo;

type Props = {
  /** Sem nome, ou com um que a biblioteca não tem, mostra-se que falta a fotografia. */
  nome: string | undefined;
  /** Texto alternativo. Vazio quando o nome da peça já está escrito ao lado. */
  alt?: string;
  tamanhos: string;
  prioridade?: boolean;
  className?: string;
};

export function ImagemPeca({ nome = "", alt = "", tamanhos, prioridade = false, className = "" }: Props) {
  const carregamento = prioridade ? ({ loading: "eager", fetchPriority: "high" } as const) : ({ loading: "lazy" } as const);
  if (nome.startsWith("data:image/")) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={nome} alt={alt} decoding="async" className={`peca object-contain ${className}`} {...carregamento} />;
  }
  const dados = registo[nome];
  if (!dados) return <SemImagem alt={alt} className={className} />;
  const lista = (formato: string) => dados.larguras.map((l) => `${ficheiro(`/img/pecas/${nome}-${l}.${formato}`)} ${l}w`).join(", ");
  return (
    <picture className={`peca ${className}`}>
      <source type="image/avif" srcSet={lista("avif")} sizes={tamanhos} />
      <img src={ficheiro(`/img/pecas/${nome}-${dados.larguras.at(-1)}.webp`)} srcSet={lista("webp")} sizes={tamanhos} alt={alt} width={dados.largura} height={dados.altura} decoding="async" {...carregamento} />
    </picture>
  );
}

function SemImagem({ alt, className }: { alt: string; className: string }) {
  return (
    <span role={alt ? "img" : undefined} aria-label={alt || undefined} className={`sem-imagem grid place-items-center text-tinta-2 ${className}`}>
      <Icone nome="imagem" className="size-6" />
      <span className="px-4 text-center text-sm font-medium">Sem fotografia</span>
    </span>
  );
}
