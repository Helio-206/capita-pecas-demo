import type { Page } from "@playwright/test";
import { expect, juntar, lerWhatsApp, test } from "./apoio";

const grupo = (page: Page, nome: string) => page.getByRole("region", { name: new RegExp(`^${nome}`) });
const pedido = (page: Page, nome: string) => page.getByRole("article", { name: nome });

async function encomendaCompleta(page: Page) {
  await juntar(page, "radiador", "bateria");
  await page.goto("encomenda/");
  await page.getByLabel("Marca", { exact: true }).selectOption("Toyota");
  await page.getByLabel("Modelo", { exact: true }).selectOption("Hilux");
  await page.getByLabel("Ano").fill("2015");
  await page.getByText("Levanto na loja", { exact: true }).click();
  await page.getByLabel("Nome", { exact: true }).fill("Ana Paulo");
}

test("a loja abre nos pedidos, com exemplos que se percebem como exemplos", async ({ page }) => {
  await page.goto("administracao/");
  await expect(page.getByRole("tab", { name: "Pedidos" })).toHaveAttribute("aria-selected", "true");
  for (const nome of ["Por orçamentar", "À espera do cliente", "Por entregar"]) await expect(grupo(page, nome).getByRole("article")).toHaveCount(1);
  await expect(page.getByText("Os que se chamam “Exemplo” são inventados")).toBeVisible();
  await page.getByRole("button", { name: "Retirar os exemplos" }).click();
  await expect(page.getByRole("article")).toHaveCount(0);
  await page.getByRole("button", { name: "Desfazer" }).click();
  await expect(page.getByRole("article")).toHaveCount(3);
});

test("a mensagem do cliente, colada, vira um pedido arrumado que avança até à entrega", async ({ page }) => {
  await encomendaCompleta(page);
  const { texto } = lerWhatsApp(await page.getByRole("link", { name: "Abrir no WhatsApp" }).getAttribute("href"));
  await page.goto("administracao/");
  await page.getByRole("button", { name: "Colar uma mensagem" }).click();
  await page.getByLabel("Mensagem recebida no WhatsApp").fill(texto);
  await page.getByRole("button", { name: "Arrumar pedido" }).click();

  const ana = pedido(page, "Ana Paulo");
  await expect(grupo(page, "Por orçamentar").getByRole("article")).toHaveCount(2);
  await expect(ana).toBeInViewport();
  for (const parte of ["Toyota Hilux 2015", "Radiador", "Bateria", "Levanto na loja", "CP-"]) await expect(ana).toContainText(parte);

  await ana.getByRole("button", { name: "Orçamento enviado" }).click();
  await expect(grupo(page, "À espera do cliente").getByRole("article", { name: "Ana Paulo" })).toBeFocused();
  await ana.getByRole("button", { name: "Cliente aceitou" }).click();
  await ana.getByRole("button", { name: "Entregue", exact: true }).click();
  await expect(grupo(page, "Entregues").getByRole("article", { name: "Ana Paulo" })).toBeVisible();
  await page.reload();
  await expect(grupo(page, "Entregues").getByRole("article", { name: "Ana Paulo" })).toBeVisible();
  await ana.getByRole("button", { name: "Voltar atrás" }).click();
  await expect(grupo(page, "Por entregar").getByRole("article", { name: "Ana Paulo" })).toBeVisible();

  await ana.getByRole("button", { name: "Retirar o pedido de Ana Paulo" }).click();
  await expect(ana).toHaveCount(0);
  await page.getByRole("button", { name: "Desfazer" }).click();
  await expect(grupo(page, "Por entregar").getByRole("article", { name: "Ana Paulo" })).toBeVisible();
});

test("depois de abrir o WhatsApp, vê-se o mesmo pedido do lado da loja", async ({ page, context }) => {
  await encomendaCompleta(page);
  const nova = context.waitForEvent("page");
  await page.getByRole("link", { name: "Abrir no WhatsApp" }).click();
  await (await nova).close();
  await page.getByRole("link", { name: "Ver este pedido do lado da loja" }).click();
  await expect(page).toHaveURL(/\/administracao\/$/);
  await page.getByRole("button", { name: "Trazer a encomenda deste navegador" }).click();
  await expect(pedido(page, "Ana Paulo")).toContainText("Toyota Hilux 2015");
  await expect(page.getByRole("button", { name: "Trazer a encomenda deste navegador" })).toBeHidden();
});

test("uma mensagem que não é um pedido não entra, e diz-se o que falta", async ({ page }) => {
  await page.goto("administracao/");
  await page.getByRole("button", { name: "Colar uma mensagem" }).click();
  const campo = page.getByLabel("Mensagem recebida no WhatsApp");
  await campo.fill("Bom dia, têm pneus?");
  await page.getByRole("button", { name: "Arrumar pedido" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Cole a mensagem inteira" })).toBeVisible();
  await expect(campo).toBeFocused();
  await expect(page.getByRole("article")).toHaveCount(3);
});

test("começar a escrever enquanto o painel ainda abre não o empurra para fora do sítio", async ({ page }) => {
  await page.goto("administracao/");
  const campo = page.getByLabel("Mensagem recebida no WhatsApp");
  const caixa = page.locator(".abre > div");
  await caixa.evaluate((c) => c.addEventListener("scroll", () => { document.title = `empurrado ${c.scrollTop}`; }));
  await page.getByRole("button", { name: "Colar uma mensagem" }).click();
  await campo.pressSequentially("Bom dia");
  await expect(campo).toHaveValue("Bom dia");
  await page.locator(".abre").evaluate((a) => Promise.all(a.getAnimations().map((x) => x.finished)));
  await expect(page).not.toHaveTitle(/empurrado/);
});

test("os separadores andam com as setas e o endereço diz qual está aberto", async ({ page }) => {
  await page.goto("administracao/");
  await page.getByRole("tab", { name: "Pedidos" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Artigos e preços" })).toBeFocused();
  await expect(page).toHaveURL(/#artigos$/);
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Pedidos" })).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowLeft");
  await expect(page).toHaveURL(/#loja$/);
  await page.reload();
  await expect(page.getByRole("tab", { name: "Loja e contactos" })).toHaveAttribute("aria-selected", "true");
});

for (const [quem, reducedMotion, desliza] of [["toda a gente", "no-preference", true], ["quem prefere menos movimento", "reduce", false]] as const) {
  test(`para ${quem}, o pedido que muda de coluna ${desliza ? "desliza até lá" : "aparece logo lá"}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.addInitScript(() => {
      const animar = Element.prototype.animate;
      Element.prototype.animate = function (...o) { document.documentElement.dataset.mexidos = `${document.documentElement.dataset.mexidos ?? ""} ${this.id}`; return animar.apply(this, o); };
    });
    await page.goto("administracao/");
    const id = await pedido(page, "Exemplo 1").getAttribute("id");
    await pedido(page, "Exemplo 1").getByRole("button", { name: "Orçamento enviado" }).click();
    await expect(grupo(page, "À espera do cliente").getByRole("article", { name: "Exemplo 1" })).toBeFocused();
    const mexidos = (await page.locator("html").getAttribute("data-mexidos")) ?? "";
    expect(mexidos.split(" ").includes(id!)).toBe(desliza);
  });
}
