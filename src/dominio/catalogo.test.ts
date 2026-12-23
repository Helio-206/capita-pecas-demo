import { describe, expect, test } from "vitest";
import { contarPorCategoria, escreverFiltros, filtrosVazios, lerFiltros, ordensDisponiveis, paginaDaPeca, procurar } from "./catalogo";
import type { Catalogo, Produto } from "./esquemas";
import { interpretarPesquisa } from "./viatura";
import catalogoDoSite from "#dados/catalogo.json";
import viaturas from "#dados/viaturas.json";

const base = { resumo: "", descricao: "", sinais: [], confirmar: [], sinonimos: [], imagens: ["x"], preco: null, precoPublicadoEm: null, origem: "exemplo", viaturas: [], destaque: false } as const;
const p = (d: Partial<Produto> & Pick<Produto, "id" | "nome" | "categoria" | "tipo" | "referencia">): Produto => ({ ...base, sinais: [], confirmar: [], sinonimos: [], imagens: ["x"], viaturas: [], ...d });
const catalogo: Pick<Catalogo, "categorias" | "produtos"> = {
  categorias: [
    { id: "travoes", nome: "Travões", grupo: "pecas", resumo: "", imagem: "x", tipos: [{ id: "discos", nome: "Discos" }, { id: "pastilhas", nome: "Pastilhas" }] },
    { id: "arrefecimento", nome: "Arrefecimento", grupo: "pecas", resumo: "", imagem: "x", tipos: [{ id: "bombas-agua", nome: "Bombas de água" }] },
  ],
  produtos: [
    p({ id: "disco", nome: "Disco de travão", categoria: "travoes", tipo: "discos", referencia: "DEMO-TRV-01", descricao: "Trabalha com as pastilhas." }),
    p({ id: "pastilhas", nome: "Pastilhas de travão", categoria: "travoes", tipo: "pastilhas", referencia: "DEMO-TRV-02", sinonimos: ["calços"] }),
    p({ id: "bomba", nome: "Bomba de água", categoria: "arrefecimento", tipo: "bombas-agua", referencia: "DEMO-ARR-02" }),
  ],
};
const ids = (f: Partial<typeof filtrosVazios>) => procurar(catalogo, { ...filtrosVazios, ...f }).produtos.map((x) => x.id);

describe("procurar", () => {
  test("sem filtros devolve tudo pela ordem do catálogo", () => {
    expect(ids({})).toEqual(["disco", "pastilhas", "bomba"]);
  });
  test("encontra sem acentos e em maiúsculas", () => {
    expect(ids({ q: "BOMBA AGUA" })).toEqual(["bomba"]);
  });
  test("encontra pelo nome que se usa na oficina", () => {
    const r = procurar(catalogo, { ...filtrosVazios, q: "calcos" });
    expect(r.produtos.map((x) => x.id)).toEqual(["pastilhas"]);
    expect(r.aproximado).toBe(false);
  });
  test("encontra pela referência, mesmo incompleta", () => {
    expect(ids({ q: "trv-02" })).toEqual(["pastilhas"]);
  });
  test("o nome pesa mais do que a descrição", () => {
    expect(ids({ q: "pastilhas" })).toEqual(["pastilhas", "disco"]);
  });
  test("se há artigos com todas as palavras, só aparecem esses", () => {
    expect(ids({ q: "disco travão" })).toEqual(["disco"]);
    expect(ids({ q: "bomba agua" })).toEqual(["bomba"]);
  });
  test("singular e plural são a mesma procura", () => {
    expect(ids({ q: "pastilha" })[0]).toBe("pastilhas");
    expect(ids({ q: "discos travões" })[0]).toBe("disco");
  });
  test("com um erro de escrita mostra parecidos e avisa", () => {
    const r = procurar(catalogo, { ...filtrosVazios, q: "pastilias" });
    expect(r.produtos[0]?.id).toBe("pastilhas");
    expect(r.aproximado).toBe(true);
    expect(procurar(catalogo, { ...filtrosVazios, q: "pastilhas" }).aproximado).toBe(false);
  });
  test("numa palavra curta, uma letra trocada é outra palavra: “cabo” não é “cubo”", () => {
    const comCubo = { ...catalogo, produtos: [p({ id: "rolamento", nome: "Rolamento de roda", categoria: "travoes", tipo: "discos", referencia: "R", sinonimos: ["cubo"] })] };
    expect(procurar(comCubo, { ...filtrosVazios, q: "cubo" }).produtos).toHaveLength(1);
    expect(procurar(comCubo, { ...filtrosVazios, q: "cabo" }).produtos).toHaveLength(0);
  });
  test("quem procura “turbo” chega ao motor a gasóleo, não a um tubo", () => {
    expect(procurar(catalogoDoSite as unknown as Catalogo, { ...filtrosVazios, q: "turbo" })).toMatchObject({ aproximado: false, produtos: [{ id: "motor-gasoleo" }] });
  });
  test("havendo a palavra certa, não junta peças com um nome parecido: “sensor abs” não traz o kit do tensor", () => {
    expect(procurar(catalogoDoSite as unknown as Catalogo, { ...filtrosVazios, q: "sensor abs" }).produtos.map((x) => x.id)).toEqual(["sensor-temperatura"]);
  });
  test.each([
    ["junta da colaça", "junta-cabeca"],
    ["colaça", "cabeca-motor"],
    ["capas de biela", "casquilhos"],
    ["pivot", "braco-suspensao"],
    ["cardan", "semi-eixo"],
    ["motor de partida", "motor-arranque"],
  ])("o nome de oficina “%s” chega à peça certa", (q, id) => {
    const r = procurar(catalogoDoSite as unknown as Catalogo, { ...filtrosVazios, q });
    expect([r.produtos[0]?.id, r.aproximado, r.parcial]).toEqual([id, false, false]);
  });
  test("filtra por categoria e por tipo de peça ao mesmo tempo", () => {
    expect(ids({ categoria: "travoes" })).toEqual(["disco", "pastilhas"]);
    expect(ids({ categoria: "travoes", tipo: "discos" })).toEqual(["disco"]);
  });
  test("a pesquisa respeita a categoria escolhida", () => {
    expect(ids({ q: "bomba", categoria: "travoes" })).toEqual([]);
  });
  test("ordena por nome nos dois sentidos, à portuguesa", () => {
    expect(ids({ ordem: "nome" })).toEqual(["bomba", "disco", "pastilhas"]);
    expect(ids({ ordem: "nome-desc" })).toEqual(["pastilhas", "disco", "bomba"]);
  });
  test("por preço, os artigos sob consulta ficam sempre no fim", () => {
    const comPreco = { ...catalogo, produtos: catalogo.produtos.map((x) => (x.id === "disco" ? { ...x, preco: 90000 } : x.id === "bomba" ? { ...x, preco: 20000 } : x)) };
    const lista = (ordem: "preco" | "preco-desc") => procurar(comPreco, { ...filtrosVazios, ordem }).produtos.map((x) => x.id);
    expect(lista("preco")).toEqual(["bomba", "disco", "pastilhas"]);
    expect(lista("preco-desc")).toEqual(["disco", "bomba", "pastilhas"]);
  });
  test("não altera o catálogo recebido", () => {
    const antes = catalogo.produtos.map((x) => x.id);
    ids({ ordem: "nome" });
    expect(catalogo.produtos.map((x) => x.id)).toEqual(antes);
  });
});

describe("procurar com palavras a mais", () => {
  test("um pormenor que o catálogo não tem não esconde a peça, e o resultado diz que é parcial", () => {
    for (const q of ["pastilhas da frente", "pastilhas dianteiras", "pastilhas d4d", "pastilhas novas originais"]) {
      const r = procurar(catalogo, { ...filtrosVazios, q });
      expect([q, r.produtos.map((x) => x.id), r.parcial]).toEqual([q, ["pastilhas"], true]);
    }
    expect(procurar(catalogo, { ...filtrosVazios, q: "pastilhas de travão" }).parcial).toBe(false);
  });
  test("a peça pedida manda: uma palavra desconhecida no início não traz artigos ao calhas", () => {
    expect(ids({ q: "espelho do travão" })).toEqual([]);
    expect(ids({ q: "espelho direito" })).toEqual([]);
  });
  test("só pormenores não chegam para procurar", () => {
    expect(ids({ q: "novo original" })).toEqual([]);
  });
  test("com um erro de escrita e um pormenor ainda encontra", () => {
    expect(procurar(catalogo, { ...filtrosVazios, q: "pastilias dianteiras" })).toMatchObject({ produtos: [{ id: "pastilhas" }], parcial: true });
  });
  test("ficam os artigos que batem certo em mais palavras", () => {
    expect(ids({ q: "disco de travão ventilado" })).toEqual(["disco"]);
  });

  test.each([
    ["amortecedor dianteiro hilux", "amortecedor"], ["amortecedor da frente", "amortecedor"], ["amortecedor traseiro esquerdo", "amortecedor"],
    ["pastilhas da frente", "pastilhas-travao"], ["pastilhas hilux d4d", "pastilhas-travao"], ["filtro de oleo hilux 2.5", "filtro-oleo"],
    ["radiador automatico", "radiador"], ["bomba de agua original", "bomba-agua"], ["motor hilux usado", "motor-gasolina"], ["motor 2kd", "motor-gasolina"],
    ["alternador 12v", "alternador"], ["farol direito", "lampada-farol"], ["lampada h7", "lampada-farol"], ["bateria 70ah", "bateria"],
    ["embraiagem completa", "kit-embraiagem"], ["kit embraiagem hiace", "kit-embraiagem"], ["jante 17", "jante"], ["jantes hilux 17", "jante"],
    ["vela iridium", "velas-ignicao"], ["sensor abs", "sensor-temperatura"], ["disco de travao traseiro prado 2012", "disco-travao"], ["quero saber o preço do radiador", "radiador"],
  ])("no catálogo do site, “%s” encontra a peça", (frase, id) => {
    const { termos } = interpretarPesquisa(frase, viaturas.marcas);
    expect(procurar(catalogoDoSite as Catalogo, { ...filtrosVazios, q: termos }).produtos[0]?.id).toBe(id);
  });
  test.each(["espelho", "espelho do motor", "retrovisor direito", "autorádio"])("no catálogo do site, “%s” não traz outra coisa", (frase) => {
    expect(procurar(catalogoDoSite as Catalogo, { ...filtrosVazios, q: frase }).produtos).toEqual([]);
  });
});

describe("ordensDisponiveis", () => {
  test("só oferece ordenar por preço quando há pelo menos dois preços", () => {
    expect(ordensDisponiveis(catalogo.produtos).map((o) => o.id)).toEqual(["relevancia", "nome", "nome-desc"]);
    const doisPrecos = catalogo.produtos.map((x, i) => (i < 2 ? { ...x, preco: 1000 } : x));
    expect(ordensDisponiveis(doisPrecos).map((o) => o.id)).toContain("preco");
  });
});

describe("contarPorCategoria", () => {
  test("conta os artigos de cada categoria", () => {
    expect(contarPorCategoria(catalogo.produtos)).toEqual({ travoes: 2, arrefecimento: 1 });
  });
});

describe("filtros no endereço", () => {
  test("ida e volta sem perder nada", () => {
    const f = { q: "bomba de água", categoria: "arrefecimento", tipo: "bombas-agua", ordem: "nome" as const };
    expect(lerFiltros(new URLSearchParams(escreverFiltros(f)), catalogo.categorias)).toEqual(f);
  });
  test("os valores por omissão não sujam o endereço", () => {
    expect(escreverFiltros(filtrosVazios)).toBe("");
  });
  test("ignora categorias, tipos e ordens que não existem", () => {
    expect(lerFiltros(new URLSearchParams("categoria=naves&tipo=asas&ordem=magia&q=vela"), catalogo.categorias)).toEqual({ ...filtrosVazios, q: "vela" });
  });
  test("um tipo de outra categoria não passa", () => {
    expect(lerFiltros(new URLSearchParams("categoria=arrefecimento&tipo=discos"), catalogo.categorias).tipo).toBe("");
  });
  test("corta pesquisas absurdamente compridas", () => {
    expect(lerFiltros(new URLSearchParams({ q: "a".repeat(500) }), catalogo.categorias).q).toHaveLength(80);
  });
});

describe("paginaDaPeca", () => {
  test("leva à página da peça", () => {
    expect(paginaDaPeca(catalogo.produtos, { id: catalogo.produtos[0]!.id, categoria: "travoes" })).toBe(`/pecas/${catalogo.produtos[0]!.id}/`);
  });
  test("se a loja retirou a peça, leva à categoria dela em vez de a uma página que não existe", () => {
    expect(paginaDaPeca(catalogo.produtos, { id: "cambota", categoria: "motor-por-dentro" })).toBe("/catalogo/motor-por-dentro/");
  });
});
