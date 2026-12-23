import catalogo from "#dados/catalogo.json";
import loja from "#dados/loja.json";
import type { Encomenda } from "@/dominio/encomenda";
import type { Produto } from "@/dominio/esquemas";
import { mensagemEncomenda } from "@/dominio/mensagem";
import { viaturaVazia } from "@/dominio/viatura";
import { Icone, type NomeIcone } from "../Icone";
import { BalaoMensagem } from "../loja/BalaoMensagem";

const PASSOS = [
  { titulo: "Escolha as peças", texto: "Do catálogo, do motor aberto ou por palavras suas. Tudo na mesma encomenda." },
  { titulo: "Diga qual é a viatura", texto: "Marca, modelo e ano. O número do chassi, se o tiver à mão." },
  { titulo: "Envie pelo WhatsApp", texto: "A mensagem abre já escrita. O vendedor responde com preço, stock e entrega." },
];
const ICONES: Record<string, NomeIcone> = { orcamento: "whatsapp", entrega: "entrega", metade: "relogio" };

const exemplo: Encomenda = {
  codigo: "CP-231226-EXEM",
  linhas: [
    { chave: "produto:pastilhas-travao", tipo: "produto", produtoId: "pastilhas-travao", quantidade: 1 },
    { chave: "produto:filtro-oleo", tipo: "produto", produtoId: "filtro-oleo", quantidade: 2 },
  ],
  entrega: { modo: "domicilio", zona: "Golfe 2" },
  nome: "Cliente de exemplo",
  notas: "",
};

export function ComoChega() {
  const texto = mensagemEncomenda({ encomenda: exemplo, viatura: { ...viaturaVazia, marca: "Toyota", modelo: "Hilux", ano: "2015", motor: "gasóleo" }, produtos: catalogo.produtos as Produto[] });
  return (
    <section className="bg-branco py-16 md:py-28" aria-labelledby="pedido-titulo">
      <div className="margens">
        <div className="grid items-start gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <div>
            <h2 id="pedido-titulo" className="titulo text-[2.25rem] md:text-[3.5rem]">O pedido chega completo ao vendedor</h2>
            <ol className="mt-7 flex flex-col gap-6 md:mt-10">
              {PASSOS.map((p, i) => (
                <li key={p.titulo} className="flex gap-4">
                  <span className="algarismos grid size-9 shrink-0 place-items-center rounded-full text-[1.0625rem] font-bold shadow-[inset_0_0_0_2px_var(--color-tinta)]">{i + 1}</span>
                  <div>
                    <h3 className="text-[1.25rem] leading-tight font-bold">{p.titulo}</h3>
                    <p className="mt-1 max-w-[42ch] text-tinta-2">{p.texto}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <figure>
            <BalaoMensagem texto={texto} className="md:p-8" />
            <figcaption className="mt-2.5 text-[0.9375rem] text-tinta-2">Exemplo da mensagem que chega ao {loja.telefones[0]!.numero}. Nada segue sem o cliente tocar em enviar.</figcaption>
          </figure>
        </div>

        <ul className="mt-14 grid gap-x-10 gap-y-7 border-t border-linha pt-8 md:mt-24 md:grid-cols-3 md:pt-10">
          {loja.servicos.map((s) => (
            <li key={s.id} className="flex gap-4 md:flex-col md:gap-3">
              <Icone nome={ICONES[s.id] ?? "certo"} className="size-8 text-vermelho" />
              <div>
                <h3 className="text-[1.25rem] leading-tight font-bold">{s.titulo}</h3>
                {s.estado === "brevemente" && <p className="mt-1.5 inline-block rounded-md bg-rosa px-2 py-0.5 text-[0.875rem] font-semibold text-vermelho-2">Brevemente, segundo a loja</p>}
                <p className="mt-1.5 max-w-[40ch] text-tinta-2">{s.texto}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
