import { expect, lerWhatsApp, test } from "./apoio";

test("prepara a consulta ao vendedor com viatura, peça e referência", async ({ page }) => {
  await page.goto("assistente/");
  await expect(page.getByText("Complete a viatura e a peça para perguntar")).toBeVisible();
  await page.getByLabel("Marca", { exact: true }).selectOption("Hyundai");
  await page.getByLabel("Modelo", { exact: true }).selectOption({ index: 1 });
  const modelo = await page.getByLabel("Modelo", { exact: true }).inputValue();
  await page.getByLabel("Ano").fill("2014");
  await expect(page.getByText("Complete a peça para perguntar")).toBeVisible();

  await page.getByLabel("Que peça é?").fill("bomba de agua");
  await page.getByText("Bomba de água", { exact: true }).first().click();
  await expect(page.getByText(`Compatibilidade com Hyundai ${modelo} 2014 por confirmar`, { exact: false })).toBeVisible();
  await page.getByLabel(/^Referência gravada na peça/).fill("25100-2B700");
  await page.getByLabel(/^O que se passa com a viatura/).fill("Perde água pelo lado da correia");

  const ligacao = page.getByRole("link", { name: "Perguntar no WhatsApp" });
  const { numero, texto } = lerWhatsApp(await ligacao.getAttribute("href"));
  expect(numero).toBe("244939129152");
  expect(texto).toBe(`*DEMONSTRAÇÃO: isto não é uma encomenda real*

Olá, Capita Peças! Queria confirmar uma peça antes de comprar.

*Peça*
Bomba de água
Referência: 25100-2B700
Perde água pelo lado da correia

*Viatura*
Hyundai ${modelo} 2014

Têm esta peça? Serve nesta viatura? Qual é o preço?`);
  await expect(page.locator("main")).not.toContainText(/é compatível|serve na sua viatura|compatibilidade confirmada/i);
});

test("basta a referência gravada na peça, sem saber o nome", async ({ page }) => {
  await page.goto("assistente/");
  await page.getByLabel("Marca", { exact: true }).selectOption("Toyota");
  await page.getByLabel("Modelo", { exact: true }).selectOption("Hilux");
  await page.getByLabel("Ano").fill("2015");
  await page.getByLabel(/^Referência gravada na peça/).fill("90915-YZZD4");
  const { texto } = lerWhatsApp(await page.getByRole("link", { name: "Perguntar no WhatsApp" }).getAttribute("href"));
  expect(texto).toContain("Peça com a referência indicada\nReferência: 90915-YZZD4");
});

test("aceita uma marca e um modelo que não estão na lista", async ({ page }) => {
  await page.goto("assistente/");
  await page.getByLabel("Marca", { exact: true }).selectOption({ label: "Outra marca" });
  await page.getByLabel("Escreva a marca").fill("Dongfeng");
  await page.getByLabel("Escreva o modelo").fill("Rich 6");
  await page.getByLabel("Ano").fill("2021");
  await page.getByLabel("Que peça é?").fill("farol");
  const { texto } = lerWhatsApp(await page.getByRole("link", { name: "Perguntar no WhatsApp" }).getAttribute("href"));
  expect(texto).toContain("*Viatura*\nDongfeng Rich 6 2021");
});

test("a consulta também se pode juntar à encomenda", async ({ page }) => {
  await page.goto("assistente/");
  await page.getByLabel("Marca", { exact: true }).selectOption("Toyota");
  await page.getByLabel("Modelo", { exact: true }).selectOption("Hilux");
  await page.getByLabel("Ano").fill("2015");
  await page.getByLabel("Que peça é?").fill("grelha da frente");
  await page.getByRole("button", { name: "Juntar à encomenda" }).click();
  await page.getByRole("link", { name: "Ver encomenda" }).click();
  await expect(page.getByRole("region", { name: "Artigos" }).getByText("grelha da frente")).toBeVisible();
  await expect(page.getByLabel("Modelo", { exact: true })).toHaveValue("Hilux");
});

test("a pergunta a meio continua lá depois de recarregar ou de ir ver outra página", async ({ page }) => {
  await page.goto("assistente/");
  await page.getByLabel("Que peça é?").fill("bomba de agua");
  await page.getByText("Bomba de água", { exact: true }).first().click();
  await page.getByLabel(/^Referência gravada na peça/).fill("25100-2B700");
  await page.getByLabel(/^O que se passa com a viatura/).fill("Perde água");
  await page.reload();
  await expect(page.getByLabel("Que peça é?")).toHaveValue("bomba de agua");
  await expect(page.getByRole("checkbox", { name: "Bomba de água" })).toBeChecked();
  await page.goto("catalogo/");
  await page.goBack();
  await expect(page.getByLabel(/^Referência gravada na peça/)).toHaveValue("25100-2B700");
  await expect(page.getByLabel(/^O que se passa com a viatura/)).toHaveValue("Perde água");
});
