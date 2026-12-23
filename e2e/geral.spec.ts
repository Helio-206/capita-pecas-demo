import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import catalogo from "../dados/catalogo.json" with { type: "json" };
import { expect, juntar, lerWhatsApp, test } from "./apoio";

const PAGINAS = ["./", "catalogo/", "catalogo/travoes/", "pecas/alternador/", "pecas/tubo-agua-celerio/", "assistente/", "encomenda/", "administracao/", "sobre-a-demonstracao/"];

async function percorrer(page: Page) {
  // Desce a página toda, para as imagens com carregamento adiado aparecerem.
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.8) {
      scrollTo({ top: y, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 60));
    }
  });
}

for (const caminho of PAGINAS) {
  test(`${caminho} abre bem: título, imagens, largura e regras de acessibilidade`, async ({ page }) => {
    test.setTimeout(60_000);
    if (caminho === "encomenda/") await juntar(page, "tubo-agua-celerio", "bateria");
    const resposta = await page.goto(caminho);
    expect(resposta?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-AO");
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page).toHaveTitle(/Capita Peças/);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.getByText("Demonstração, não é o site oficial.")).toBeVisible();

    await percorrer(page);
    const partidas = await page.evaluate(async () => {
      const imagens = [...document.images].filter((i) => i.checkVisibility());
      await Promise.all(imagens.map((i) => i.decode().catch(() => {})));
      return imagens.filter((i) => !i.naturalWidth).map((i) => i.currentSrc || i.src);
    });
    expect(partidas, "imagens partidas").toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), "a página não desliza para o lado").toBeLessThanOrEqual(0);

    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(900); // As transições acabam antes de medir contrastes.
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 4).join(" | ")}`)).toEqual([]);
  });
}

test("as janelas de pesquisa e de edição também cumprem as regras de acessibilidade", async ({ page }) => {
  await page.goto("administracao/");
  await page.getByRole("button", { name: "Editar Alternador", exact: true }).click();
  await page.waitForTimeout(700);
  const edicao = await new AxeBuilder({ page }).include("dialog[open]").analyze();
  expect(edicao.violations.map((v) => v.id)).toEqual([]);
  await page.getByRole("dialog").getByRole("button", { name: "Fechar", exact: true }).click();
  await page.getByRole("button", { name: "Procurar peça" }).click();
  await page.getByRole("dialog").getByRole("combobox").fill("filtro");
  await expect(page.getByRole("dialog").getByRole("option").first()).toBeVisible();
  const procura = await new AxeBuilder({ page }).include("dialog[open]").analyze();
  expect(procura.violations.map((v) => v.id)).toEqual([]);
});

test("cada artigo do catálogo tem a sua página", async ({ request }) => {
  const respostas = await Promise.all(catalogo.produtos.map(async (p) => [p.id, (await request.get(`pecas/${p.id}/`)).status()] as const));
  expect(respostas.filter(([, estado]) => estado !== 200)).toEqual([]);
});

test("um endereço que não existe mostra o caminho de volta", async ({ page }) => {
  const resposta = await page.goto("nao-existe/");
  expect(resposta?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Esta peça não encaixa aqui" })).toBeVisible();
  await page.locator("main").getByRole("link", { name: "Ver o catálogo" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Catálogo");
});

test("teclado: saltar para o conteúdo, procurar com a barra e sair com Escape", async ({ page }) => {
  await page.goto("catalogo/");
  await page.keyboard.press("Tab");
  const saltar = page.getByRole("link", { name: "Saltar para o conteúdo" });
  await expect(saltar).toBeFocused();
  await expect(saltar).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.locator("#conteudo")).toBeFocused();
  await page.keyboard.press("/");
  const janela = page.getByRole("dialog", { name: "Procurar peça" });
  await expect(janela.getByRole("combobox")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(janela).toBeHidden();
});

test("teclado: do catálogo à encomenda sem rato", async ({ page }) => {
  await page.goto("catalogo/travoes/");
  const juntarDisco = page.getByRole("button", { name: "Juntar à encomenda: Disco de travão" });
  await juntarDisco.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("group", { name: "Quantidade de Disco de travão" })).toBeVisible();
  await page.goto("encomenda/");
  await page.getByRole("radio", { name: /Levanto na loja/ }).focus();
  await page.keyboard.press("Space");
  await expect(page.getByRole("radio", { name: /Levanto na loja/ })).toBeChecked();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: /Entrega ao domicílio/ })).toBeChecked();
});

test("os alvos de toque têm tamanho para um dedo", async ({ page }, info) => {
  test.skip(info.project.name !== "telemovel", "só interessa no telemóvel");
  for (const caminho of ["./", "catalogo/", "pecas/alternador/"]) {
    await page.goto(caminho);
    const pequenos = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>("main button, header a, header button, nav[aria-label=Atalhos] a")].filter((e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true })).map((e) => {
      const antes = getComputedStyle(e, "::before");
      const folga = antes.content !== "none" && antes.position === "absolute" ? -2 * parseFloat(antes.top || "0") : 0;
      const { width, height } = e.getBoundingClientRect();
      return { nome: e.getAttribute("aria-label") ?? e.textContent, w: Math.round(width + folga), h: Math.round(height + folga) };
    }).filter((t) => t.w < 44 || t.h < 44));
    expect(pequenos, caminho).toEqual([]);
  }
});

test.describe("antes de a página acabar de carregar", () => {
  /** Segura o JavaScript, como numa rede lenta, até se chamar a função devolvida. */
  async function semJavaScript(page: Page): Promise<() => void> {
    let soltar = () => {};
    const espera = new Promise<void>((r) => { soltar = r; });
    await page.route("**/_next/static/chunks/*.js", async (rota) => { await espera; await rota.continue(); });
    return soltar;
  }

  test("a marca escolhida e o texto escrito não se perdem", async ({ page }) => {
    const soltar = await semJavaScript(page);
    await page.goto("assistente/", { waitUntil: "commit" });
    await page.getByLabel("Marca", { exact: true }).selectOption("Toyota");
    await page.getByLabel("Que peça é?").fill("grelha da frente");
    soltar();
    await expect(page.getByLabel("Modelo", { exact: true })).toBeEnabled();
    await expect(page.getByLabel("Marca", { exact: true })).toHaveValue("Toyota");
    await page.getByLabel("Modelo", { exact: true }).selectOption("Hilux");
    await page.getByLabel("Ano").fill("2015");
    const { texto } = lerWhatsApp(await page.getByRole("link", { name: "Perguntar no WhatsApp" }).getAttribute("href"));
    expect(texto).toContain("Toyota Hilux 2015");
    expect(texto).toContain("grelha da frente");
  });

  test("o toque em Juntar conta, e só uma vez", async ({ page }) => {
    const soltar = await semJavaScript(page);
    await page.goto("pecas/pastilhas-travao/", { waitUntil: "commit" });
    const juntar = page.getByRole("button", { name: "Juntar à encomenda", exact: true });
    await juntar.click();
    await juntar.click();
    soltar();
    await expect(page.getByRole("link", { name: "Ver encomenda", exact: true })).toBeVisible();
    await expect(page.getByRole("group", { name: "Quantidade de Pastilhas de travão" })).toHaveText("1");
  });

  test("a pesquisa segue para o catálogo mesmo sem JavaScript", async ({ page }) => {
    await semJavaScript(page);
    await page.goto("./", { waitUntil: "commit" });
    await page.getByRole("combobox", { name: "Que peça procura?" }).fill("pastilhas");
    await page.getByRole("combobox", { name: "Que peça procura?" }).press("Enter");
    await expect(page).toHaveURL(/\/catalogo\/\?q=pastilhas$/, { timeout: 5000 });
  });
});
