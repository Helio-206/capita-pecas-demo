import { readFile } from "node:fs/promises";
import sharp from "sharp";
import { artigos, cartao, contagem, expect, juntar, lerWhatsApp, test } from "./apoio";

test("mudar um preço na lista muda o catálogo, a ficha e a mensagem", async ({ page }) => {
  await page.goto("administracao/#artigos");
  const preco = page.getByLabel("Preço de Alternador, em kwanzas");
  await preco.fill("85000");
  await preco.press("Enter");
  await expect(preco).toHaveValue("85.000,00");
  await expect(page.getByText("1 alteração neste navegador")).toBeVisible();

  await page.goto("catalogo/electrico-ignicao/");
  await expect(cartao(page, "Alternador")).toContainText("85.000,00 Kz");
  await juntar(page, "alternador");
  await expect(page.getByText("85.000,00 Kz").first()).toBeVisible();
  await page.goto("encomenda/");
  const { texto } = lerWhatsApp(await page.getByRole("link", { name: "Abrir no WhatsApp" }).getAttribute("href"));
  expect(texto).toContain("Preço visto no site: 85.000,00 Kz (confirmar)");

  // Com dois preços, já faz sentido ordenar por preço.
  await page.goto("catalogo/");
  await page.getByLabel("Ordenar").selectOption({ label: "Preço mais baixo" });
  await expect(artigos(page).getByRole("article").first()).toContainText("70.000,00 Kz");
  await expect(artigos(page).getByRole("article").nth(1)).toContainText("85.000,00 Kz");
});

test("avisa antes de publicar um exemplo com preço e deixa de avisar quando o preço é da loja", async ({ page }) => {
  await page.goto("administracao/#artigos");
  const publicar = page.getByRole("region", { name: "Publicar para toda a gente" });
  await expect(publicar.getByText("ainda está como exemplo")).toBeHidden();
  const preco = page.getByLabel("Preço de Bateria, em kwanzas");
  await preco.fill("95000");
  await preco.press("Enter");
  await expect(publicar.getByText(/1 artigo tem preço mas ainda está como exemplo: Bateria/)).toBeVisible();

  await page.getByRole("button", { name: "Editar Bateria" }).click();
  const janela = page.getByRole("dialog", { name: "Editar artigo" });
  await janela.getByLabel("O que se sabe deste artigo").selectOption({ label: "É um artigo da loja" });
  await janela.getByRole("button", { name: "Guardar artigo" }).click();
  await expect(janela).toBeHidden();
  await expect(publicar.getByText("ainda está como exemplo")).toBeHidden();
});

test("um preço mal escrito não é guardado e a mensagem explica como escrever", async ({ page }) => {
  await page.goto("administracao/#artigos");
  const preco = page.getByLabel("Preço de Bateria, em kwanzas");
  await preco.fill("oitenta mil");
  await preco.press("Enter");
  await expect(page.getByText("Escreva só o valor, por exemplo 85.000,00")).toBeVisible();
  await expect(preco).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByText("Igual à versão publicada")).toBeVisible();
});

test("criar um artigo novo com fotografia carregada do telemóvel", async ({ page }) => {
  await page.goto("administracao/#artigos");
  await page.getByRole("button", { name: "Novo artigo" }).click();
  const janela = page.getByRole("dialog", { name: "Novo artigo" });

  await janela.getByRole("button", { name: "Guardar artigo" }).click();
  await expect(janela.getByLabel("Nome", { exact: true })).toBeFocused();
  await expect(janela.getByRole("alert").first()).toBeVisible();

  await janela.getByLabel("Nome", { exact: true }).fill("Bomba de direcção");
  await janela.getByLabel("Preço em kwanzas").fill("120.000");
  await janela.getByLabel("Categoria").selectOption("suspensao-direccao");
  await janela.getByLabel("Tipo de peça").selectOption("direccao");
  const fotografia = await sharp({ create: { width: 2400, height: 1800, channels: 3, background: "#7b8794" } }).jpeg().toBuffer();
  await janela.getByTestId("fotografia").setInputFiles({ name: "bomba.jpg", mimeType: "image/jpeg", buffer: fotografia });
  await expect(janela.getByRole("img", { name: "Fotografia 1" })).toBeVisible();
  await janela.getByRole("button", { name: "Guardar artigo" }).click();
  await expect(janela).toBeHidden();
  await expect(page.getByText("ainda está como exemplo")).toBeHidden();

  await page.goto("catalogo/suspensao-direccao/?tipo=direccao");
  const novo = cartao(page, "Bomba de direcção");
  await expect(novo).toContainText("120.000,00 Kz");
  const imagem = novo.locator("img").first();
  await expect(imagem).toHaveAttribute("src", /^data:image\//);
  expect(await imagem.evaluate((i: HTMLImageElement) => Math.max(i.naturalWidth, i.naturalHeight))).toBe(900);
  await novo.getByRole("link", { name: "Bomba de direcção" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Bomba de direcção");
  await expect(page.locator("main")).not.toContainText(/referência é inventada|imagem é ilustrativa|Artigo de exemplo/);
});

test("um artigo novo sem fotografia não aparece com a de outra peça, e pode ir para a página inicial", async ({ page }) => {
  await page.goto("administracao/#artigos");
  await page.getByRole("button", { name: "Novo artigo" }).click();
  const janela = page.getByRole("dialog", { name: "Novo artigo" });
  await janela.getByLabel("Nome", { exact: true }).fill("Retrovisor");
  await janela.getByLabel("Mostrar na página inicial").check();
  await janela.getByRole("button", { name: "Guardar artigo" }).click();
  await expect(janela).toBeHidden();
  await page.goto("catalogo/?q=retrovisor");
  await expect(cartao(page, "Retrovisor")).toContainText("Sem fotografia");
  await expect(cartao(page, "Retrovisor").locator("img")).toHaveCount(0);
  await cartao(page, "Retrovisor").getByRole("link", { name: "Retrovisor" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Retrovisor");
  await juntar(page, "radiador");
  await page.goto("./");
  await expect(page.getByRole("region", { name: "Temos todo tipo de peças e acessórios" }).getByRole("link", { name: "Retrovisor" })).toBeVisible();
});

test("um preço com zeros a mais não estraga o que já estava feito", async ({ page }) => {
  await page.goto("administracao/#artigos");
  await page.getByLabel("Preço de Alternador, em kwanzas").fill("85000");
  await page.keyboard.press("Enter");
  const preco = page.getByLabel("Preço de Bateria, em kwanzas");
  await preco.fill("1.000.000.000");
  await preco.press("Enter");
  await expect(page.getByText("O valor é demasiado alto. Confirme os zeros.")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Preço de Alternador, em kwanzas")).toHaveValue("85.000,00");
});

test("o editor diz o que está a mais nas listas, em vez de não fazer nada", async ({ page }) => {
  await page.goto("administracao/#artigos");
  await page.getByRole("button", { name: "Editar Radiador", exact: true }).click();
  const janela = page.getByRole("dialog", { name: "Editar artigo" });
  const sinais = janela.getByLabel(/^Sinais de que está a falhar/);
  await sinais.fill(Array.from({ length: 9 }, (_, i) => `sinal ${i}`).join("\n"));
  await janela.getByRole("button", { name: "Guardar artigo" }).click();
  await expect(janela.getByRole("alert")).toHaveText("use no máximo 8 linhas.");
  await expect(sinais).toBeFocused();
});

test("sem espaço no navegador, o editor explica porque não guardou e não perde o que se escreveu", async ({ page }) => {
  await page.goto("administracao/#artigos");
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException("cheio", "QuotaExceededError"); }; });
  await page.getByRole("button", { name: "Editar Radiador", exact: true }).click();
  const janela = page.getByRole("dialog", { name: "Editar artigo" });
  await janela.getByLabel("Nome", { exact: true }).fill("Radiador grande");
  await janela.getByRole("button", { name: "Guardar artigo" }).click();
  await expect(janela.getByRole("alert")).toContainText("Não há espaço neste navegador");
  await expect(janela.getByLabel("Nome", { exact: true })).toHaveValue("Radiador grande");
});

test("retirar um artigo, desfazer e repor tudo", async ({ page }) => {
  await page.goto("administracao/#artigos");
  await page.getByRole("button", { name: "Editar Radiador", exact: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Retirar", exact: true }).click();
  await expect(page.getByText("41 artigos")).toBeVisible();
  await page.getByRole("button", { name: "Desfazer" }).click();
  await expect(page.getByText("42 artigos")).toBeVisible();

  const preco = page.getByLabel("Preço de Radiador, em kwanzas");
  await preco.fill("1");
  await preco.press("Enter");
  await page.getByRole("button", { name: "Repor tudo" }).click();
  await expect(preco).toHaveValue("");
  await expect(page.getByText("Igual à versão publicada")).toBeVisible();
});

test("fechar com alterações por guardar pergunta primeiro", async ({ page }) => {
  await page.goto("administracao/#artigos");
  await page.getByRole("button", { name: "Editar Radiador", exact: true }).click();
  const janela = page.getByRole("dialog", { name: "Editar artigo" });
  await janela.getByLabel("Nome", { exact: true }).fill("Radiador grande");
  await page.keyboard.press("Escape");
  await expect(janela.getByText("Tem alterações por guardar.")).toBeVisible();
  await janela.getByRole("button", { name: "Continuar a editar" }).click();
  await expect(janela.getByLabel("Nome", { exact: true })).toHaveValue("Radiador grande");
  await page.keyboard.press("Escape");
  await janela.getByRole("button", { name: "Descartar" }).click();
  await expect(janela).toBeHidden();
  await expect(page.getByText("Igual à versão publicada")).toBeVisible();
  await expect(page.getByRole("button", { name: "Editar Radiador", exact: true })).toBeFocused();
});

test("carregar várias vezes em Escape não deixa a página presa", async ({ page }) => {
  await page.goto("administracao/#artigos");
  const editar = page.getByRole("button", { name: "Editar Radiador", exact: true });
  await editar.click();
  const janela = page.getByRole("dialog", { name: "Editar artigo" });
  await janela.getByLabel("Nome", { exact: true }).fill("Radiador grande");
  for (let i = 0; i < 4; i++) await page.keyboard.press("Escape");
  await expect(janela).toBeHidden();
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflowY)).not.toBe("hidden");
  await editar.click();
  await expect(janela).toBeVisible();
});

test("exportar e voltar a importar dá o mesmo catálogo", async ({ page }) => {
  await page.goto("administracao/#artigos");
  await page.getByLabel("Preço de Jante de liga leve, em kwanzas").fill("45000");
  await page.keyboard.press("Enter");
  const [ficheiro] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Exportar catálogo" }).click()]);
  expect(ficheiro.suggestedFilename()).toBe("catalogo.json");
  const texto = await readFile(await ficheiro.path(), "utf8");
  const dados = JSON.parse(texto) as { produtos: { id: string; preco: number | null }[] };
  expect(dados.produtos).toHaveLength(42);
  expect(dados.produtos.find((p) => p.id === "jante")?.preco).toBe(45000);

  await page.getByRole("button", { name: "Repor tudo" }).click();
  await page.getByTestId("importar").setInputFiles({ name: "catalogo.json", mimeType: "application/json", buffer: Buffer.from(texto) });
  await expect(page.getByLabel("Preço de Jante de liga leve, em kwanzas")).toHaveValue("45.000,00");
});

test("um ficheiro com erros é recusado e o catálogo fica como estava", async ({ page }) => {
  await page.goto("administracao/#artigos");
  await page.getByTestId("importar").setInputFiles({ name: "catalogo.json", mimeType: "application/json", buffer: Buffer.from('{"produtos": [') });
  await expect(page.getByRole("alert").filter({ hasText: "O ficheiro não foi importado" })).toBeVisible();
  await page.getByTestId("importar").setInputFiles({ name: "catalogo.json", mimeType: "application/json", buffer: Buffer.from('{"versao":1,"categorias":[],"produtos":[]}') });
  await expect(page.getByRole("alert").filter({ hasText: "O ficheiro não foi importado" })).toBeVisible();
  await page.goto("catalogo/");
  await expect(contagem(page)).toHaveText("42 artigos");
});

test("mudar o telefone e o horário muda o site inteiro", async ({ page }) => {
  await page.goto("administracao/#loja");
  await page.getByLabel("Telefone 1").fill("+244 923 000 111");
  await page.getByLabel("Telefone 1").blur();
  await expect(page.getByLabel("Telefone 1")).toHaveValue("923 000 111");
  await page.getByLabel("Ligação do mapa").fill("https://maps.app.goo.gl/exemplo");
  await page.getByRole("group", { name: "Domingo" }).getByLabel("Aberta").check();
  await page.getByRole("group", { name: "Sábado" }).getByLabel("Aberta").uncheck();
  await page.getByRole("button", { name: "Guardar contactos" }).click();
  await expect(page.getByText("1 alteração neste navegador")).toBeVisible();

  await juntar(page, "jante");
  await page.goto("encomenda/");
  expect(lerWhatsApp(await page.getByRole("link", { name: "Abrir no WhatsApp" }).getAttribute("href")).numero).toBe("244923000111");
  await page.goto("./#loja");
  await expect(page.locator("#loja")).toContainText("923 000 111");
  await expect(page.locator("#loja")).toContainText(/Domingo\s*08:00 às 13:00/);
  await expect(page.locator("#loja")).toContainText(/Sábado\s*Fechado/);
  await expect(page.locator("#loja").getByRole("link", { name: "Abrir no mapa" })).toHaveAttribute("href", "https://maps.app.goo.gl/exemplo");
  await expect(page.locator("#loja")).not.toContainText("páginas públicas");
  await expect(page.getByRole("region", { name: "O pedido chega completo ao vendedor" })).toContainText("923 000 111");
  await expect(page.locator("main")).not.toContainText("939 129 152");
});

test("emendar um algarismo a meio do telefone não guarda outro número sem avisar", async ({ page }) => {
  await page.goto("administracao/#loja");
  const telefone = page.getByLabel("Telefone 1");
  await telefone.evaluate((e: HTMLInputElement) => { e.focus(); e.setSelectionRange(2, 2); });
  await page.keyboard.type("5");
  await page.getByRole("button", { name: "Guardar contactos" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "escreva nove algarismos" })).toBeVisible();
  await expect(page.getByText("Igual à versão publicada")).toBeVisible();
});

test("exportar os contactos leva o que está escrito, e o ficheiro volta a entrar", async ({ page }) => {
  await page.goto("administracao/#loja");
  await page.getByLabel("Telefone 2").fill("923000222");
  const [ficheiro] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Exportar contactos" }).click()]);
  const texto = await readFile(await ficheiro.path(), "utf8");
  expect((JSON.parse(texto) as { telefones: { numero: string }[] }).telefones[1]?.numero).toBe("923 000 222");
  await page.getByRole("button", { name: "Repor tudo" }).click();
  await expect(page.getByLabel("Telefone 2")).toHaveValue("954 409 979");
  await page.getByTestId("importar").filter({ visible: false }).last().setInputFiles({ name: "loja.json", mimeType: "application/json", buffer: Buffer.from(texto) });
  await expect(page.getByLabel("Telefone 2")).toHaveValue("923 000 222");
});

test("um horário impossível é recusado", async ({ page }) => {
  await page.goto("administracao/#loja");
  await page.getByLabel("Sábado, abre às").fill("17:00");
  await page.getByRole("button", { name: "Guardar contactos" }).click();
  await expect(page.getByRole("group", { name: "Sábado" }).getByRole("alert")).toBeVisible();
  await expect(page.getByText("Igual à versão publicada")).toBeVisible();
});
