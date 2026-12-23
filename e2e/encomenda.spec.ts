import { cartao, expect, juntar, lerWhatsApp, test } from "./apoio";

test("juntar, mudar quantidades, retirar e repor", async ({ page }) => {
  await page.goto("catalogo/travoes/");
  await page.getByRole("button", { name: "Juntar à encomenda: Pastilhas de travão" }).click();
  await page.getByRole("button", { name: "Juntar à encomenda: Disco de travão" }).click();
  await cartao(page, "Disco de travão").getByRole("button", { name: "Mais um: Disco de travão" }).click();
  await expect(cartao(page, "Disco de travão").getByRole("group", { name: "Quantidade de Disco de travão" })).toContainText("2");

  await page.getByRole("link", { name: "Encomenda" }).filter({ visible: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("A sua encomenda");
  await expect(page.getByText(/^3 artigos, pedido CP-/)).toBeVisible();

  await page.getByRole("button", { name: "Menos um: Disco de travão" }).click();
  await expect(page.getByText(/^2 artigos, pedido CP-/)).toBeVisible();
  await page.getByRole("button", { name: "Retirar Pastilhas de travão" }).click();
  await expect(page.getByText(/^1 artigo, pedido CP-/)).toBeVisible();
  await page.getByRole("button", { name: "Repor" }).click();
  await expect(page.getByText(/^2 artigos, pedido CP-/)).toBeVisible();
  const nomes = page.getByRole("region", { name: "Artigos" }).getByRole("link");
  await expect(nomes.first()).toHaveText("Pastilhas de travão");
});

test("retirar o último artigo mostra a encomenda vazia com caminho para continuar", async ({ page }) => {
  await juntar(page, "bateria");
  await page.goto("encomenda/");
  await page.getByRole("button", { name: "Retirar Bateria" }).click();
  await expect(page.getByText("Ainda não escolheu nenhuma peça")).toBeVisible();
  await expect(page.locator("main").getByRole("link", { name: "Ver o catálogo" })).toBeVisible();
});

test("a encomenda e a viatura continuam lá depois de fechar a página", async ({ page, context }) => {
  await juntar(page, "radiador");
  await page.goto("encomenda/");
  await page.getByLabel("Marca", { exact: true }).selectOption("Toyota");
  await page.getByLabel("Modelo", { exact: true }).selectOption("Hilux");
  await page.getByLabel("Ano").fill("2015");
  await page.getByLabel("Nome", { exact: true }).fill("Ana Paulo");
  await page.close();

  const outra = await context.newPage();
  await outra.goto("encomenda/");
  await expect(outra.getByRole("region", { name: "Artigos" }).getByRole("link", { name: "Radiador" })).toBeVisible();
  await expect(outra.getByLabel("Modelo", { exact: true })).toHaveValue("Hilux");
  await expect(outra.getByLabel("Ano")).toHaveValue("2015");
  await expect(outra.getByLabel("Nome", { exact: true })).toHaveValue("Ana Paulo");
});

test("o WhatsApp abre no número da Capita com o pedido completo, e nada é enviado", async ({ page, context }) => {
  await juntar(page, "tubo-agua-celerio", "pastilhas-travao");
  await page.getByRole("button", { name: "Mais um: Pastilhas de travão" }).click();
  await page.goto("encomenda/");

  await page.getByRole("button", { name: "Juntar uma peça que não está no catálogo" }).click();
  await page.getByLabel("Que peça é?").fill("Espelho do lado esquerdo");
  await page.getByLabel(/^Referência gravada na peça/).fill("87940-0K010");
  await page.getByRole("button", { name: "Juntar à encomenda", exact: true }).click();

  await page.getByLabel("Marca", { exact: true }).selectOption("Suzuki");
  await page.getByLabel("Modelo", { exact: true }).selectOption("Celerio");
  await page.getByLabel("Ano").fill("2016");
  await page.getByLabel(/^Combustível/).selectOption("gasolina");
  await page.getByLabel(/^Número do chassi/).fill("ma3etde1s00123456");
  await page.getByText("Entrega ao domicílio", { exact: true }).click();
  await page.getByLabel("Bairro ou zona").fill("Golfe 2");
  await page.getByLabel("Nome", { exact: true }).fill("Ana Paulo");
  await page.getByLabel(/^Notas para o vendedor/).fill("Preciso até sábado & de manhã.");
  await expect(page.getByText("Pedido completo").filter({ visible: true })).toBeVisible();

  const codigo = /CP-\d{6}-[0-9A-Z]{4}/.exec(await page.getByText(/artigos, pedido CP-/).innerText())![0];
  const botao = page.getByRole("link", { name: "Abrir no WhatsApp" });
  const { numero, servidor, texto } = lerWhatsApp(await botao.getAttribute("href"));
  expect(servidor).toBe("wa.me");
  expect(numero).toBe("244939129152");
  expect(texto).toBe(`*DEMONSTRAÇÃO: isto não é uma encomenda real*

Olá, Capita Peças! Gostava de um orçamento.
Pedido ${codigo}

*Artigos*
1. Tubo de água para Suzuki Celerio
   Quantidade: 1
   Referência: DEMO-ARR-03
   Preço visto no site: 70.000,00 Kz (confirmar)
2. Pastilhas de travão
   Quantidade: 2
   Referência: DEMO-TRV-01
   Preço: sob consulta
3. Espelho do lado esquerdo
   Quantidade: 1
   Referência gravada na peça: 87940-0K010
Soma dos preços vistos no site: 70.000,00 Kz, mais 2 artigos por orçamentar

*Viatura*
Suzuki Celerio 2016, gasolina
Chassi: MA3ETDE1S00123456
Confirme, por favor, se as peças servem nesta viatura.

*Entrega*
Ao domicílio, em Golfe 2 (condições e custo a confirmar)

*Nome*
Ana Paulo

*Notas*
Preciso até sábado & de manhã.`);

  // Só abre quando a pessoa toca, e é a pessoa que carrega em enviar dentro do WhatsApp.
  expect(context.pages()).toHaveLength(1);
  const [janela] = await Promise.all([context.waitForEvent("page"), botao.click()]);
  await janela.waitForLoadState();
  expect(new URL(janela.url()).host).toBe("wa.me");
  await expect(page.getByText("O WhatsApp abriu com o pedido escrito. A mensagem só segue quando tocar em enviar.")).toBeVisible();

  await page.getByRole("button", { name: "Começar encomenda nova" }).click();
  await expect(page.getByText("Ainda não escolheu nenhuma peça")).toBeVisible();
  await page.getByRole("button", { name: "Repor" }).click();
  await expect(page.getByText(/^4 artigos, pedido CP-/)).toBeVisible();
});

test("a engrenagem diz o que falta e fecha quando o pedido fica completo", async ({ page }) => {
  await juntar(page, "filtro-oleo");
  await page.goto("encomenda/");
  const falta = page.locator('[aria-live="polite"]').filter({ hasText: /^(Falta|Faltam|Pedido completo)/, visible: true });
  await expect(falta).toHaveText("Faltam a viatura, a entrega e o nome");
  await page.getByText("Levanto na loja", { exact: true }).click();
  await expect(falta).toHaveText("Faltam a viatura e o nome");
  await page.getByLabel("Nome", { exact: true }).fill("Ana Paulo");
  await expect(falta).toHaveText("Falta a viatura");
  await page.getByLabel("Marca", { exact: true }).selectOption("Kia");
  await page.getByLabel("Modelo", { exact: true }).selectOption({ index: 1 });
  await page.getByLabel("Ano").fill("2012");
  await expect(falta).toContainText("Pedido completo");
});

test("copiar o pedido põe a mensagem na área de transferência", async ({ page, context, baseURL }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: new URL(baseURL!).origin });
  await juntar(page, "jante");
  await page.goto("encomenda/");
  await page.getByRole("button", { name: "Copiar pedido" }).click();
  await expect(page.getByText("Pedido copiado")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("1. Jante de liga leve");
});

test("os erros dos formulários dizem como corrigir", async ({ page }) => {
  await juntar(page, "jante");
  await page.goto("encomenda/");
  await page.getByLabel("Ano").fill("1890");
  await expect(page.getByRole("alert").filter({ hasText: /ano/i })).toBeVisible();
  await page.getByRole("button", { name: "Juntar uma peça que não está no catálogo" }).click();
  await page.getByRole("button", { name: "Juntar à encomenda", exact: true }).click();
  await expect(page.getByText("Escreva que peça é, por exemplo “espelho esquerdo”.")).toBeVisible();
  await expect(page.getByLabel("Que peça é?")).toBeFocused();
});
