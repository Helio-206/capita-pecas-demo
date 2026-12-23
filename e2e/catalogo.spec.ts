import { artigos, cartao, contagem, expect, test } from "./apoio";

const campo = "Procurar no catálogo";

test("mostra o catálogo inteiro, com imagem, referência e preço em cada artigo", async ({ page }) => {
  await page.goto("catalogo/");
  await expect(contagem(page)).toHaveText("42 artigos");
  await expect(artigos(page).getByRole("article")).toHaveCount(42);
  const pastilhas = cartao(page, "Pastilhas de travão");
  await expect(pastilhas).toContainText("DEMO-TRV-01");
  await expect(pastilhas).toContainText("Preço sob consulta");
  await expect(pastilhas).toContainText("Exemplo");
  await expect(cartao(page, "Tubo de água para Suzuki Celerio")).toContainText("70.000,00 Kz");
  await expect(cartao(page, "Tubo de água para Suzuki Celerio")).toContainText("Publicado pela loja");
});

test("a pesquisa encontra por nome, sem acentos, no plural e por referência", async ({ page }) => {
  await page.goto("catalogo/");
  const q = page.getByRole("searchbox", { name: campo });
  await q.fill("travao pastilha");
  await expect(artigos(page).getByRole("article").first()).toContainText("Pastilhas de travão");
  await q.fill("demo-ele-04");
  await expect(contagem(page)).toHaveText("1 artigo");
  await expect(cartao(page, "Alternador")).toBeVisible();
  await page.getByRole("button", { name: "Limpar pesquisa" }).click();
  await expect(contagem(page)).toHaveText("42 artigos");
});

test("um erro de escrita ainda encontra a peça e diz que é parecida", async ({ page }) => {
  await page.goto("catalogo/?q=alternadro");
  await expect(cartao(page, "Alternador")).toBeVisible();
  await expect(contagem(page)).toContainText("parecidos com “alternadro”");
});

test("filtra por categoria e por tipo, e o endereço dá para partilhar", async ({ page, baseURL }) => {
  await page.goto("catalogo/");
  await page.getByRole("navigation", { name: "Categorias" }).first().getByRole("link", { name: /^Eléctrico e ignição/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Eléctrico e ignição");
  await expect(page).toHaveURL(`${baseURL}catalogo/electrico-ignicao/`);
  const total = await artigos(page).getByRole("article").count();
  await page.getByRole("navigation", { name: "Tipo de peça" }).getByRole("link", { name: "Velas e bobines" }).click();
  await expect(page).toHaveURL(/\/catalogo\/electrico-ignicao\/\?tipo=ignicao$/);
  await expect(cartao(page, "Velas de ignição")).toBeVisible();
  expect(await artigos(page).getByRole("article").count()).toBeLessThan(total);

  // Quem recebe a ligação vê o mesmo filtro.
  await page.reload();
  await expect(page.getByRole("navigation", { name: "Tipo de peça" }).getByRole("link", { name: "Velas e bobines" })).toHaveAttribute("aria-current", "true");
  await expect(cartao(page, "Alternador")).toHaveCount(0);

  await page.goBack();
  await expect(cartao(page, "Alternador")).toBeVisible();
});

test("ordena por nome nos dois sentidos", async ({ page }) => {
  await page.goto("catalogo/");
  const nomes = () => artigos(page).getByRole("heading", { level: 2 }).allTextContents();
  const alfabetica = [...(await nomes())].sort((a, b) => a.localeCompare(b, "pt"));
  await page.getByLabel("Ordenar").selectOption("nome");
  await expect.poll(nomes).toEqual(alfabetica);
  await page.getByLabel("Ordenar").selectOption("nome-desc");
  await expect.poll(nomes).toEqual([...alfabetica].reverse());
  await expect(page).toHaveURL(/ordem=nome-desc/);
});

test("só oferece ordenar por preço quando há mais de um preço", async ({ page }) => {
  await page.goto("catalogo/");
  await expect(page.getByLabel("Ordenar").getByRole("option", { name: /Preço/ })).toHaveCount(0);
});

test("sem resultados, a procura transforma-se num pedido ao vendedor", async ({ page }) => {
  await page.goto("catalogo/?q=limpa-neves");
  await expect(page.getByRole("heading", { name: "Não há “limpa-neves” no catálogo" })).toBeVisible();
  await page.getByRole("button", { name: "Juntar à encomenda", exact: true }).click();
  await page.getByRole("link", { name: "Ver encomenda" }).click();
  await expect(page.getByRole("list").getByText("limpa-neves")).toBeVisible();
});

test("um pormenor a mais não esconde a peça, e as palavras do cliente seguem com o pedido", async ({ page }) => {
  await page.goto("catalogo/?q=amortecedor+dianteiro+hilux");
  await expect(contagem(page)).toHaveText("1 artigo perto de “amortecedor dianteiro”");
  await expect(cartao(page, "Amortecedor")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Procura “amortecedor dianteiro”?" })).toBeVisible();
  await page.getByRole("button", { name: "Juntar à encomenda", exact: true }).click();
  await expect(page.getByText("“amortecedor dianteiro” já está na encomenda")).toBeVisible();
  await page.goto("encomenda/");
  await expect(page.getByRole("region", { name: "Artigos" }).getByText("amortecedor dianteiro")).toBeVisible();
});

test("depois de juntar uma peça por palavras, a procura seguinte começa de novo", async ({ page }) => {
  await page.goto("catalogo/?q=limpa-neves");
  await page.getByRole("button", { name: "Juntar à encomenda", exact: true }).click();
  await expect(page.getByText("“limpa-neves” já está na encomenda")).toBeVisible();
  await page.getByRole("searchbox", { name: campo }).fill("retrovisor");
  await expect(page.getByRole("heading", { name: "Não há “retrovisor” no catálogo" })).toBeVisible();
  await expect(page.getByLabel("Que peça é?")).toHaveValue("retrovisor");
  await expect(page.getByText("já está na encomenda")).toBeHidden();
});

test("a página da peça tem tudo o que ajuda a decidir, sem prometer compatibilidade", async ({ page }) => {
  await page.goto("catalogo/travoes/");
  await cartao(page, "Pastilhas de travão").getByRole("link", { name: "Pastilhas de travão" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Pastilhas de travão");
  await expect(page).toHaveURL(/\/pecas\/pastilhas-travao\/$/);
  await expect(page.getByText("Referência DEMO-TRV-01")).toBeVisible();
  for (const titulo of ["Para que serve", "Sinais de que está a falhar", "Confirme antes de comprar", "Também em travões"]) await expect(page.getByRole("heading", { name: titulo })).toBeVisible();
  await expect(page.getByText(/^Artigo de exemplo\./)).toBeVisible();
  await expect(page.locator("main")).not.toContainText(/é compatível|compatibilidade garantida|em stock|disponível/i);
});

test("a galeria mostra a outra vista da peça", async ({ page }) => {
  await page.goto("pecas/alternador/");
  const segunda = page.getByRole("button", { name: "Vista 2 de 2" });
  await expect(segunda).toHaveAttribute("aria-pressed", "false");
  await segunda.click();
  await expect(segunda).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("img", { name: "Alternador, outra vista" })).toBeInViewport({ ratio: 0.4 });
});

test("quem não vê a peça nos resultados pede-a por palavras, sem sair dali", async ({ page }) => {
  await page.goto("catalogo/?q=ventoinha");
  await expect(contagem(page)).toHaveText("1 artigo");
  await expect(page.getByRole("heading", { name: "Não é o que procura?" })).toBeVisible();
  await page.getByRole("button", { name: "Juntar “ventoinha”" }).click();
  await expect(page.getByText("“ventoinha” já está na encomenda")).toBeVisible();
  await page.getByRole("link", { name: "Ver encomenda" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "ventoinha" })).toBeVisible();
});
