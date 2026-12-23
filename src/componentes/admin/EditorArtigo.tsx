"use client";

import { useId, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { errosDoProduto, type Catalogo, type Produto } from "@/dominio/esquemas";
import { formatarKwanzas, lerKwanzas } from "@/dominio/preco";
import { guardarArtigo, identificadorNovo, retirarArtigo } from "@/dominio/rascunho";
import { mudarCatalogo } from "@/estado/rascunho";
import { Campo } from "../Campo";
import { Icone } from "../Icone";
import { EscolherImagens } from "./EscolherImagens";

const linhas = (texto: string) => texto.split("\n").map((l) => l.trim()).filter(Boolean);

export function EditorArtigo({ catalogo, inicial, novo, aoFechar }: { catalogo: Catalogo; inicial: Produto; novo: boolean; aoFechar: () => void }) {
  const id = useId();
  const dialogo = useRef<HTMLDialogElement>(null);
  const formulario = useRef<HTMLFormElement>(null);
  const [artigo, setArtigo] = useState(inicial);
  const [preco, setPreco] = useState(inicial.preco === null ? "" : formatarKwanzas(inicial.preco).replace(" Kz", ""));
  const [sinais, setSinais] = useState(inicial.sinais.join("\n"));
  const [confirmar, setConfirmar] = useState(inicial.confirmar.join("\n"));
  const [sinonimos, setSinonimos] = useState(inicial.sinonimos.join(", "));
  const [erros, setErros] = useState<Record<string, string>>({});
  const [mexido, setMexido] = useState(false);
  const [aDescartar, setADescartar] = useState(false);
  const [semEspaco, setSemEspaco] = useState(false);

  useLayoutEffect(() => {
    const d = dialogo.current!;
    if (!d.open) d.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
      d.close(); // Antes de sair da página: é isto que devolve o foco ao botão que abriu a janela.
    };
  }, []);

  const mudar = (parte: Partial<Produto>) => { setMexido(true); setArtigo((a) => ({ ...a, ...parte })); };
  const categoria = catalogo.categorias.find((c) => c.id === artigo.categoria) ?? catalogo.categorias[0]!;
  /** A primeira vez pergunta. Insistir, com Escape ou no X, é a resposta. */
  const sair = () => (mexido && !aDescartar ? setADescartar(true) : aoFechar());

  function guardar(e: FormEvent) {
    e.preventDefault();
    const lido = lerKwanzas(preco);
    const outros = catalogo.produtos.filter((p) => novo || p.id !== inicial.id);
    const pronto: Produto = {
      ...artigo,
      id: novo ? identificadorNovo(artigo.nome, catalogo.produtos.map((p) => p.id)) : inicial.id,
      nome: artigo.nome.trim(), referencia: artigo.referencia.trim(), resumo: artigo.resumo.trim(), descricao: artigo.descricao.trim(),
      preco: lido.ok ? lido.valor : null,
      precoPublicadoEm: lido.ok && lido.valor === inicial.preco ? inicial.precoPublicadoEm : null,
      sinais: linhas(sinais), confirmar: linhas(confirmar), sinonimos: sinonimos.split(",").map((s) => s.trim()).filter(Boolean),
    };
    const novos = errosDoProduto(pronto);
    if (!lido.ok) novos.preco = lido.erro;
    if (outros.some((p) => p.referencia.toLowerCase() === pronto.referencia.toLowerCase())) novos.referencia = "Já existe um artigo com esta referência.";
    setErros(novos);
    if (Object.keys(novos).length) {
      requestAnimationFrame(() => formulario.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    if (mudarCatalogo((c) => guardarArtigo(c, pronto), `${pronto.nome}: guardado neste navegador`)) aoFechar();
    else setSemEspaco(true);
  }

  function retirar() {
    if (mudarCatalogo((c) => retirarArtigo(c, inicial.id), `${inicial.nome}: retirado do catálogo`)) aoFechar();
  }

  const invalido = (campo: string, ajuda = false) => ({ "aria-invalid": Boolean(erros[campo]), "aria-describedby": [ajuda && `${id}-${campo}-ajuda`, erros[campo] && `${id}-${campo}-erro`].filter(Boolean).join(" ") || undefined });

  return (
    <dialog ref={dialogo} aria-labelledby={`${id}-titulo`} onCancel={(e) => { e.preventDefault(); sair(); }} onClose={aoFechar} className="gaveta bg-papel">
      <form ref={formulario} noValidate onSubmit={guardar} className="flex h-full flex-col">
        <header className="flex items-center gap-3 border-b border-linha px-5 py-3">
          <h2 id={`${id}-titulo`} className="titulo flex-1 text-[1.625rem]">{novo ? "Novo artigo" : "Editar artigo"}</h2>
          <button type="button" onClick={sair} aria-label="Fechar" className="grid size-11 place-items-center rounded-controlo hover:bg-bancada"><Icone nome="fechar" /></button>
        </header>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Campo id={`${id}-nome`} etiqueta="Nome" erro={erros.nome} className="sm:col-span-2">
              <input id={`${id}-nome`} className="campo" maxLength={80} autoComplete="off" value={artigo.nome} onChange={(e) => mudar({ nome: e.target.value })} {...invalido("nome")} />
            </Campo>
            <Campo id={`${id}-preco`} etiqueta="Preço em kwanzas" erro={erros.preco} ajuda={erros.preco ? undefined : "Vazio mostra “Preço sob consulta”."}>
              <input id={`${id}-preco`} className="campo algarismos" inputMode="decimal" autoComplete="off" value={preco} onChange={(e) => { setMexido(true); setPreco(e.target.value); }} {...invalido("preco")} />
            </Campo>
            <Campo id={`${id}-referencia`} etiqueta="Referência" erro={erros.referencia}>
              <input id={`${id}-referencia`} className="campo algarismos" maxLength={40} autoComplete="off" value={artigo.referencia} onChange={(e) => mudar({ referencia: e.target.value })} {...invalido("referencia")} />
            </Campo>
            <Campo id={`${id}-categoria`} etiqueta="Categoria">
              <select id={`${id}-categoria`} className="campo" value={artigo.categoria} onChange={(e) => { const c = catalogo.categorias.find((x) => x.id === e.target.value)!; mudar({ categoria: c.id, tipo: c.tipos[0]!.id }); }}>
                {catalogo.categorias.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
            </Campo>
            <Campo id={`${id}-tipo`} etiqueta="Tipo de peça">
              <select id={`${id}-tipo`} className="campo" value={artigo.tipo} onChange={(e) => mudar({ tipo: e.target.value })}>
                {categoria.tipos.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
              </select>
            </Campo>
            <div className="sm:col-span-2">
              <EscolherImagens escolhidas={artigo.imagens} aoMudar={(imagens) => mudar({ imagens })} erro={erros.imagens} />
            </div>
            <Campo id={`${id}-resumo`} etiqueta="Resumo numa linha" opcional erro={erros.resumo} className="sm:col-span-2">
              <input id={`${id}-resumo`} className="campo" maxLength={140} value={artigo.resumo} onChange={(e) => mudar({ resumo: e.target.value })} {...invalido("resumo")} />
            </Campo>
            <Campo id={`${id}-descricao`} etiqueta="Para que serve" opcional erro={erros.descricao} className="sm:col-span-2">
              <textarea id={`${id}-descricao`} className="campo" rows={4} maxLength={1200} value={artigo.descricao} onChange={(e) => mudar({ descricao: e.target.value })} {...invalido("descricao")} />
            </Campo>
            <Campo id={`${id}-sinais`} etiqueta="Sinais de que está a falhar" opcional ajuda="Um por linha." erro={erros.sinais}>
              <textarea id={`${id}-sinais`} className="campo" rows={4} value={sinais} onChange={(e) => { setMexido(true); setSinais(e.target.value); }} {...invalido("sinais", true)} />
            </Campo>
            <Campo id={`${id}-confirmar`} etiqueta="O que confirmar antes de comprar" opcional ajuda="Um por linha." erro={erros.confirmar}>
              <textarea id={`${id}-confirmar`} className="campo" rows={4} value={confirmar} onChange={(e) => { setMexido(true); setConfirmar(e.target.value); }} {...invalido("confirmar", true)} />
            </Campo>
            <Campo id={`${id}-sinonimos`} etiqueta="Outros nomes" opcional ajuda="Separados por vírgulas. A pesquisa também os encontra." erro={erros.sinonimos} className="sm:col-span-2">
              <input id={`${id}-sinonimos`} className="campo" value={sinonimos} onChange={(e) => { setMexido(true); setSinonimos(e.target.value); }} {...invalido("sinonimos", true)} />
            </Campo>
            <Campo id={`${id}-origem`} etiqueta="O que se sabe deste artigo" className="sm:col-span-2">
              <select id={`${id}-origem`} className="campo" value={artigo.origem} onChange={(e) => mudar({ origem: e.target.value as Produto["origem"] })}>
                <option value="exemplo">É um exemplo, falta confirmar</option>
                <option value="anunciado">É um exemplo de um tipo de peça que a loja anuncia</option>
                <option value="publicado">É um artigo da loja</option>
              </select>
            </Campo>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold sm:col-span-2">
              <input type="checkbox" className="size-5.5 accent-vermelho" checked={artigo.destaque} onChange={(e) => mudar({ destaque: e.target.checked })} />
              Mostrar na página inicial
            </label>
          </div>
        </div>

        <footer className="border-t border-linha bg-branco px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          {semEspaco && <p role="alert" className="mb-3 flex gap-2 leading-snug font-semibold text-vermelho-2"><Icone nome="aviso" className="size-5.5" />Não há espaço neste navegador para guardar. Retire uma fotografia e tente outra vez.</p>}
          {aDescartar ? (
            <div role="alert" className="flex flex-wrap items-center justify-between gap-2.5">
              <p className="font-semibold">Tem alterações por guardar.</p>
              <div className="flex gap-2.5">
                <button type="button" className="botao botao-contorno min-h-12 px-4" onClick={aoFechar}>Descartar</button>
                <button type="button" className="botao botao-tinta min-h-12 px-4" onClick={() => setADescartar(false)}>Continuar a editar</button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              {!novo && <button type="button" onClick={retirar} className="botao min-h-12 px-3 text-vermelho-2 hover:bg-rosa"><Icone nome="lixo" className="size-5" />Retirar</button>}
              <button type="submit" className="botao botao-vermelho ml-auto min-h-12">Guardar artigo</button>
            </div>
          )}
        </footer>
      </form>
    </dialog>
  );
}
