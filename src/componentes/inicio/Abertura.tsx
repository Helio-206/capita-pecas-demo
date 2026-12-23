import { CampoPesquisa } from "../pesquisa/CampoPesquisa";

/** As duas linhas do lema ocupam a mesma medida: estreita em cima, larga em baixo, como as letras do logótipo. */
export function Abertura() {
  return (
    <>
      <h1 className="lema">
        <span className="lema__estreita">Damos vida à sua</span> <span className="lema__larga">viatura</span>
      </h1>
      <p className="mt-3 max-w-[34ch] text-[1.0625rem] leading-snug md:mt-5 md:text-[1.25rem]">Motores, peças e acessórios. Escolha aqui e o pedido segue já escrito para o WhatsApp da loja.</p>
      <CampoPesquisa className="mt-4 md:mt-7" />
    </>
  );
}
