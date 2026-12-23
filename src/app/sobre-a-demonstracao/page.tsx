import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import catalogo from "#dados/catalogo.json";
import dadosDaLoja from "#dados/loja.json";
import type { Loja } from "@/dominio/esquemas";
import { resumoHorario } from "@/dominio/horario";
import { porExtenso } from "@/dominio/origem";
import { formatarKwanzas } from "@/dominio/preco";

export const metadata: Metadata = {
  title: "O que é real e o que é exemplo",
  description: "O que foi publicado pela Capita Peças Comercial e o que é só exemplo nesta demonstração.",
};

const loja = dadosDaLoja as Loja;
const FACEBOOK = loja.redes[0]!.url;
const DIRECTORIO = "https://www.findglocal.com/AO/Luanda/139571033127340/Capita-Pe%C3%A7as-Comercial";
const publicado = catalogo.produtos.find((p) => p.origem === "publicado" && p.preco !== null && p.precoPublicadoEm);
const exemplos = catalogo.produtos.filter((p) => p.origem !== "publicado").length;
const data = (iso: string | null | undefined) => (iso ? porExtenso(iso) : "");

const REAL: { titulo: string; texto: string; fonte: string; url: string }[] = [
  { titulo: "Nome e actividade", texto: `${loja.nome}. ${loja.actividade}.`, fonte: "Facebook da loja", url: FACEBOOK },
  { titulo: "Telefones", texto: loja.telefones.map((t) => t.numero).join(" e "), fonte: `Facebook, ${data("2026-11-19")}`, url: FACEBOOK },
  { titulo: "Morada", texto: loja.morada.linhas.join(", "), fonte: "Dados da página, no directório FindGlocal", url: DIRECTORIO },
  { titulo: "Horário", texto: resumoHorario(loja.horario, loja.encerra).map((h) => `${h.dias}: ${h.horas.toLowerCase()}`).join(". "), fonte: "Dados da página, no directório FindGlocal", url: DIRECTORIO },
  ...(publicado ? [{ titulo: "Um preço", texto: `${publicado.nome}, ${formatarKwanzas(publicado.preco ?? 0)}`, fonte: `Facebook, ${data(publicado.precoPublicadoEm)}`, url: FACEBOOK }] : []),
  { titulo: "Entrega ao domicílio", texto: "Anunciada no cartaz de perfil da loja.", fonte: "Facebook da loja", url: FACEBOOK },
  { titulo: "Pagar metade e receber em casa", texto: "Anunciado como “brevemente disponível”.", fonte: `Facebook, ${data("2026-11-05")}`, url: FACEBOOK },
];

const EXEMPLO: { titulo: string; texto: string }[] = [
  ...(exemplos > 0 ? [{ titulo: `${exemplos} artigos do catálogo`, texto: "Os que têm a etiqueta “Exemplo”. Mostram o tipo de peças que a loja anuncia, ou que é normal haver numa loja destas. Não significam que haja stock." }] : []),
  { titulo: "As referências começadas por DEMO", texto: "São inventadas. Assim ninguém as confunde com referências de fabricante." },
  { titulo: "Os pedidos do lado da loja", texto: "Os que dizem “Exemplo” são inventados, só para mostrar como a lista funciona. Não são clientes." },
  { titulo: "Marcas e modelos do assistente", texto: "São uma lista geral de carros que circulam em Angola. O site nunca diz que uma peça serve: quem confirma é o vendedor." },
  { titulo: "O ponto no mapa", texto: "É aproximado. A loja pode dar o ponto certo." },
  { titulo: "O logótipo", texto: "Foi redesenhado a partir da imagem pública de perfil. Pertence à Capita e será trocado pelo original se a loja quiser." },
];

export default function SobreADemonstracao() {
  return (
    <div className="margens pt-6 pb-24 md:pt-12 md:pb-32">
      <h1 className="titulo text-[2.75rem] md:text-[4.75rem]">O que é real <span className="block">e o que é exemplo</span></h1>
      <p className="mt-5 max-w-[58ch] text-[1.125rem] md:text-[1.25rem]">
        Esta é uma demonstração, feita para a Capita ver como podia ser a sua loja na Internet. Não é o site oficial e não foi encomendada nem aprovada pela Capita.
      </p>

      <div className="mt-12 grid items-start gap-x-16 gap-y-14 md:mt-20 lg:grid-cols-[1.25fr_1fr]">
        <section aria-labelledby="real">
          <h2 id="real" className="titulo text-[1.875rem] md:text-[2.5rem]">Publicado pela Capita</h2>
          <dl className="mt-5 border-t-2 border-tinta">
            {REAL.map((r) => (
              <div key={r.titulo} className="grid gap-x-6 gap-y-1 border-b border-linha py-4 sm:grid-cols-[13rem_1fr]">
                <dt className="font-bold">{r.titulo}</dt>
                <dd>
                  <span className="algarismos block">{r.texto}</span>
                  <a href={r.url} target="_blank" rel="noopener noreferrer" className="ligacao inline-flex min-h-8 items-center text-[0.9375rem]">{r.fonte}</a>
                </dd>
              </div>
            ))}
          </dl>
          {loja.consultadoEm && <p className="mt-4 text-[0.9375rem] text-tinta-2">Consultado a {data(loja.consultadoEm)}. Falta a Capita confirmar se tudo continua certo.</p>}
        </section>

        <section aria-labelledby="exemplo" className="rounded-painel bg-bancada p-6 md:p-9">
          <h2 id="exemplo" className="titulo text-[1.875rem] md:text-[2.5rem]">Só exemplo</h2>
          <ul className="mt-5 flex flex-col gap-5">
            {EXEMPLO.map((e) => (
              <li key={e.titulo}>
                <h3 className="font-bold">{e.titulo}</h3>
                <p className="mt-0.5 max-w-[48ch]">{e.texto}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-20 grid gap-x-16 gap-y-10 border-t border-linha pt-10 md:mt-28 md:grid-cols-3">
        <Bloco titulo="A encomenda">Abre o WhatsApp com a mensagem escrita e a primeira linha avisa que é uma demonstração. Só segue se tocar em enviar. Não há pagamentos.</Bloco>
        <Bloco titulo="Os seus dados">A encomenda, a viatura e a lista de pedidos ficam no seu navegador. O site não tem contas, cookies nem estatísticas e não envia nada a ninguém.</Bloco>
        <Bloco titulo="Imagens e letras">As peças foram modeladas em 3D para esta demonstração. Não há fotografias de outras lojas ou marcas. As letras são Anybody e Saira, com licença aberta OFL.</Bloco>
      </div>

      <div className="mt-12 flex flex-wrap gap-3">
        <Link href="/catalogo/" className="botao botao-vermelho">Ver o catálogo</Link>
        <Link href="/administracao/" className="botao botao-contorno">Abrir a administração</Link>
      </div>
    </div>
  );
}

function Bloco({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-[1.25rem] font-bold">{titulo}</h2>
      <p className="mt-1.5 max-w-[44ch] text-tinta-2">{children}</p>
    </section>
  );
}
