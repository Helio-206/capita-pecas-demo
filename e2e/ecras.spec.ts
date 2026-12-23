import { expect, juntar, test } from "./apoio";

// Tamanhos que não são os três do costume. Chega correr uma vez.
test.beforeEach(({}, info) => { test.skip(info.project.name !== "computador", "corre uma vez, com os tamanhos escritos aqui"); });

for (const width of [320, 360, 390, 412, 430]) {
  test(`a ${width} píxeis de largura os nomes do cartaz lêem-se inteiros`, async ({ page }) => {
    await page.setViewportSize({ width, height: 640 });
    await page.goto("./");
    // As linhas que sobram continuam a existir, escondidas: contam-se todas e vê-se se cabem na caixa.
    const cortados = await page.locator(".cartaz li h3 a").evaluateAll((as) => as.filter((a) => {
      const zona = document.createRange();
      zona.selectNodeContents(a);
      const linhas = [...zona.getClientRects()];
      const alturaTotal = new Set(linhas.map((r) => Math.round(r.top))).size * parseFloat(getComputedStyle(a).lineHeight);
      const caixa = a.getBoundingClientRect();
      return alturaTotal > caixa.height + 1 || linhas.some((r) => r.right > caixa.right + 1);
    }).map((a) => a.textContent));
    expect(cortados).toEqual([]);
  });
}

test("num telemóvel pequeno a barra do pedido não come o ecrã", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await juntar(page, "radiador");
  await page.goto("encomenda/");
  const barra = page.locator(".barra-pedido");
  await expect(barra).toBeVisible();
  expect((await barra.boundingBox())!.height).toBeLessThanOrEqual(76);
});

for (const width of [768, 1024, 1180, 1280]) {
  test(`a ${width} píxeis o cabeçalho cabe numa linha`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("./");
    const partidos = await page.locator("header").locator("a, button").evaluateAll((es) => es.filter((e) => e.checkVisibility()).flatMap((e) => {
      const partido = [...e.childNodes, ...[...e.children].flatMap((f) => [...f.childNodes])].some((no) => {
        if (no.nodeType !== Node.TEXT_NODE || no.parentElement!.closest(".sr-only")) return false;
        const zona = document.createRange();
        zona.selectNodeContents(no);
        return new Set([...zona.getClientRects()].map((r) => Math.round(r.top))).size > 1;
      });
      return partido || e.getBoundingClientRect().right > document.documentElement.clientWidth ? [e.textContent] : [];
    }));
    const [logo, primeira] = await Promise.all([page.locator("header svg").first().boundingBox(), page.locator("header nav a").first().boundingBox()]);
    expect(logo!.width, "o logótipo não encolhe").toBeGreaterThan(120);
    expect(primeira!.x).toBeGreaterThan(logo!.x + logo!.width);
    expect(partidos).toEqual([]);
  });
}

for (const width of [768, 900, 1024]) {
  test(`a ${width} píxeis os campos da viatura têm largura para se ler o que lá está`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    for (const caminho of ["pecas/alternador/", "./"]) {
      await page.goto(caminho);
      if (caminho !== "./") await page.getByRole("button", { name: "Indicar a minha viatura" }).click();
      const estreitos = await page.locator("main").getByLabel(/^(Marca|Modelo|Ano)$/).evaluateAll((es) => es.map((e) => Math.round(e.getBoundingClientRect().width)).filter((w) => w < 130));
      expect(estreitos, caminho).toEqual([]);
    }
  });
}

test("com o telemóvel deitado, os números do motor não ficam uns em cima dos outros", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto("./");
  await expect(page.locator(".palco")).toHaveAttribute("data-pronto", "true");
  await page.getByRole("button", { name: "Não sei o nome da peça" }).click();
  await expect(page.locator(".palco")).toHaveAttribute("data-aberto", "true");
  await page.waitForTimeout(600);
  const colados = await page.locator(".chamada__bola").evaluateAll((bolas) => {
    const caixas = bolas.filter((b) => b.checkVisibility({ opacityProperty: true, visibilityProperty: true })).map((b) => b.getBoundingClientRect());
    return caixas.filter((a, i) => caixas.some((b, j) => j > i && Math.hypot(a.x - b.x, a.y - b.y) < a.width)).length;
  });
  expect(colados).toBe(0);
  await expect(page.locator(".fichas").getByRole("link").first()).toBeInViewport();
});

test("com as letras ao dobro do tamanho, nada sai do ecrã", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await juntar(page, "radiador");
  for (const caminho of ["./", "catalogo/", "pecas/alternador/", "assistente/", "encomenda/", "administracao/", "administracao/#artigos", "administracao/#loja"]) {
    await page.goto(caminho);
    await page.addStyleTag({ content: "html { font-size: 200% !important }" });
    await page.waitForTimeout(300);
    const fora = await page.locator("header, main, footer, nav[aria-label=Atalhos], .barra-pedido").locator("a, button, h1, h2, h3, p, input, select").evaluateAll((es) => es.filter((e) => e.checkVisibility({ visibilityProperty: true }) && !e.closest(".deslizar, .fichas, .palco__fixo, .sr-only")).flatMap((e) => {
      const { left, right } = e.getBoundingClientRect();
      return right > innerWidth + 1 || left < -1 ? [`${e.tagName} ${e.textContent!.trim().slice(0, 40)}`] : [];
    }));
    expect(fora, caminho).toEqual([]);
  }
});

test("um nome comprido e sem espaços não alarga a página", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("administracao/#artigos");
  await page.getByRole("button", { name: "Editar Radiador", exact: true }).click();
  const nome = `Radiador${"comprido".repeat(8)}`;
  await page.getByRole("dialog").getByLabel("Nome", { exact: true }).fill(nome);
  await page.getByRole("dialog").getByRole("button", { name: "Guardar artigo" }).click();
  for (const caminho of ["administracao/#artigos", "catalogo/arrefecimento/", "pecas/radiador/", "./"]) {
    await page.goto(caminho);
    await expect(page.getByText(nome).first()).toBeAttached();
    const fora = await page.getByText(nome).evaluateAll((es) => es.filter((e) => e.checkVisibility() && e.getBoundingClientRect().right > document.documentElement.clientWidth).length);
    expect(fora, caminho).toBe(0);
  }
});
