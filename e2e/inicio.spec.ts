import type { Page } from "@playwright/test";
import { expect, pedir, test } from "./apoio";

const pesquisa = (page: Page) => page.getByRole("combobox", { name: "Que peça procura?" }).first();

test("a primeira vista diz o que é, deixa procurar e assume que é uma demonstração", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Damos vida à sua\s+viatura/);
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport({ ratio: 1 });
  await expect(pesquisa(page)).toBeInViewport({ ratio: 1 });
  await expect(page.getByText("Demonstração, não é o site oficial.")).toBeInViewport();
  await expect(page.locator(".palco__motor").first()).toBeInViewport();
});

test("procurar “pastilhas hilux 2015” percebe a peça e a viatura", async ({ page }) => {
  await page.goto("./");
  await pesquisa(page).fill("pastilhas hilux 2015");
  await expect(page.getByText("Para Toyota Hilux 2015")).toBeVisible();
  await expect(page.getByRole("option", { name: /Pastilhas de travão/ })).toBeVisible();
  await pesquisa(page).press("Enter");
  await expect(page).toHaveURL(/\/catalogo\/\?q=pastilhas/);
  await expect(page.getByRole("article").filter({ hasText: "Pastilhas de travão" })).toBeVisible();
  await page.getByRole("button", { name: "Guardar viatura" }).click();
  await page.goto("assistente/");
  await expect(page.getByLabel("Modelo", { exact: true })).toHaveValue("Hilux");
});

test("a pesquisa trabalha só com o teclado", async ({ page }) => {
  await page.goto("./");
  await pesquisa(page).fill("bateria");
  await pesquisa(page).press("ArrowDown");
  await expect(page.getByRole("listbox").getByRole("option", { selected: true })).toContainText("Bateria");
  await pesquisa(page).press("Enter");
  await expect(page).toHaveURL(/\/pecas\/bateria\/$/);
});

test("o motor abre com o deslizar da página e cada número leva à peça", async ({ page }) => {
  await page.goto("./");
  const palco = page.locator(".palco");
  await expect(palco).toHaveAttribute("data-pronto", "true");
  await expect(palco).toHaveAttribute("data-aberto", "false");
  await page.getByRole("button", { name: "Não sei o nome da peça" }).click();
  await expect(palco).toHaveAttribute("data-aberto", "true");

  const legenda = page.locator(".fichas");
  await expect(legenda.getByRole("link")).toHaveCount(14);
  const cambota = legenda.getByRole("link", { name: /Cambota/ });
  await cambota.focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(cambota).toHaveAttribute("data-escolhida", "true");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/pecas\/cambota\/$/);
});

test("cada um dos catorze números do motor leva à peça com esse nome", async ({ page }) => {
  await page.goto("./");
  const fichas = await page.locator(".fichas").getByRole("link").evaluateAll((as) => as.map((a) => ({ nome: a.textContent!.replace(/^\d+|Ver$/g, "").trim(), href: (a as HTMLAnchorElement).href })));
  expect(fichas).toHaveLength(14);
  const raizes = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().split(/[^a-z]+/).filter((p) => p.length >= 4).map((p) => p.slice(0, 4));
  const paginas = await pedir(page, fichas.map((f) => f.href));
  for (const [i, { nome, href }] of fichas.entries()) {
    const html = paginas[i]!.html.replace(/<!--.*?-->/g, "");
    const titulos = [...html.matchAll(href.includes("/pecas/") ? /<h1[^>]*>(.*?)<\/h1>/gs : /<h[23][^>]*>(.*?)<\/h[23]>/gs)].map((m) => m[1]!.replace(/<[^>]+>/g, " ")).join(" ");
    expect(raizes(titulos).some((r) => raizes(nome).includes(r)), `${nome} leva a ${href}, com o título ${titulos.slice(0, 60)}`).toBe(true);
  }
});

test("quem prefere menos movimento abre e fecha o motor com um botão", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const palco = page.locator(".palco");
  await expect(palco).toHaveAttribute("data-pronto", "true");
  await page.getByRole("button", { name: "Não sei o nome da peça" }).click();
  await expect(palco).toHaveAttribute("data-aberto", "true");
  await page.getByRole("button", { name: "Fechar o motor" }).click();
  await expect(palco).toHaveAttribute("data-aberto", "false");
});

test("as doze peças do cartaz juntam-se à encomenda com um toque, e um engano desfaz-se", async ({ page }) => {
  await page.goto("./");
  const cartaz = page.getByRole("region", { name: "Temos todo tipo de peças e acessórios" });
  await expect(cartaz.getByRole("listitem")).toHaveCount(12);
  await expect(cartaz.getByRole("link", { name: "Terminal de direcção" })).toBeVisible();
  await expect(cartaz.getByRole("link", { name: /Casquilhos/ })).toHaveCount(0);
  await cartaz.getByRole("button", { name: "Juntar à encomenda: Cambota" }).click();
  await page.getByRole("button", { name: "Desfazer" }).click();
  await expect(cartaz.getByRole("button", { name: "Juntar à encomenda: Cambota" })).toBeVisible();
  await cartaz.getByRole("button", { name: "Juntar à encomenda: Radiador" }).click();
  await cartaz.getByRole("button", { name: /^Juntar mais um: Radiador/ }).click();
  await expect(cartaz.getByRole("button", { name: "Juntar mais um: Radiador. Já tem 2" })).toBeVisible();
  await expect(cartaz.getByText("70.000,00 Kz")).toBeVisible();
});

test("todas as categorias estão na página inicial e abrem", async ({ page }) => {
  await page.goto("./");
  const categorias = page.getByRole("region", { name: "Categorias" }).getByRole("link");
  await expect(categorias).toHaveCount(10);
  await categorias.filter({ hasText: "Arrefecimento" }).click();
  await expect(page).toHaveURL(/\/catalogo\/arrefecimento\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Arrefecimento");
});

test.describe("horário, com a hora de Luanda", () => {
  for (const [quando, texto] of [
    ["2026-12-21T09:30:00Z", "Aberto agora, fecha às 16:00"],
    ["2026-12-21T14:45:00Z", "Fecha daqui a 15 minutos"],
    ["2026-12-26T14:30:00Z", "Fechado agora, abre na segunda-feira às 08:00"],
    ["2026-12-25T10:00:00Z", "Hoje é feriado, ligue antes de ir"],
  ] as const) {
    test(texto, async ({ page }) => {
      await page.clock.setFixedTime(new Date(quando));
      await page.goto("./#loja");
      await expect(page.locator("#loja").getByText(texto)).toBeVisible();
    });
  }
});

test("quem é da loja encontra a administração a partir da página inicial", async ({ page }) => {
  await page.goto("./");
  await page.locator("main").getByRole("link", { name: "Ver o lado da loja" }).click();
  await expect(page).toHaveURL(/\/administracao\/$/);
});

test("contactos e mapa abrem no sítio certo", async ({ page }) => {
  await page.goto("./");
  const loja = page.locator("#loja");
  await expect(loja.getByRole("link", { name: "939 129 152" })).toHaveAttribute("href", "tel:+244939129152");
  await expect(loja.getByRole("link", { name: "954 409 979" })).toHaveAttribute("href", "tel:+244954409979");
  await expect(loja.getByRole("link", { name: "Abrir no mapa" })).toHaveAttribute("href", /^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=/);
  await expect(loja).toContainText("Golfe 1, Rua 17 de Setembro");
});
