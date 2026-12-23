import type { Produto } from "./esquemas";
import { normalizar } from "./texto";
import { nomeViatura, type Viatura } from "./viatura";

export type Compatibilidade = { estado: "sem-viatura" | "por-confirmar" | "publicada" | "outra-viatura"; texto: string };

/**
 * Nunca afirma que uma peça serve. O máximo que diz é o que a própria loja publicou,
 * e mesmo assim pede a confirmação do vendedor.
 */
export function avaliarCompatibilidade(produto: Pick<Produto, "nome" | "viaturas">, viatura: Viatura): Compatibilidade {
  const publicada = produto.viaturas[0] ? nomeViatura({ ...produto.viaturas[0], ano: "" }) : "";
  if (!viatura.marca || !viatura.modelo) {
    return { estado: "sem-viatura", texto: publicada ? `A Capita publicou esta peça para ${publicada}. Indique a sua viatura para o vendedor confirmar.` : "Indique a sua viatura para o vendedor confirmar a compatibilidade." };
  }
  const nome = nomeViatura(viatura);
  if (!publicada) return { estado: "por-confirmar", texto: `Compatibilidade com ${nome} por confirmar com o vendedor.` };

  const igual = produto.viaturas.find((v) => normalizar(v.marca) === normalizar(viatura.marca) && normalizar(v.modelo) === normalizar(viatura.modelo));
  if (!igual) return { estado: "outra-viatura", texto: `A Capita publicou esta peça para ${publicada}, não para ${nomeViatura({ ...viatura, ano: "" })}.` };
  return { estado: "publicada", texto: `A Capita publicou esta peça para ${nomeViatura({ ...igual, ano: "" })}. Confirme ${viatura.ano ? `o ano ${viatura.ano}` : "o ano"} com o vendedor.` };
}
