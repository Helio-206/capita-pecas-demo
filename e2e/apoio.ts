import { test as base, expect, type Page } from "@playwright/test";

/**
 * Cada teste falha se a página escrever erros na consola, pedir algo a outro servidor
 * ou abrir o WhatsApp a sério. Nada do que aqui corre envia mensagens.
 */
export const test = base.extend<{ vigia: string[] }>({
  vigia: [async ({ context, page, baseURL }, usar) => {
    const problemas: string[] = [];
    const casa = new URL(baseURL!).origin;
    await context.route((url) => !["data:", "blob:"].includes(url.protocol) && url.origin !== casa, (rota) => {
      const destino = rota.request().url();
      if (!destino.startsWith("https://wa.me/")) problemas.push(`Pedido a outro servidor: ${destino}`);
      return rota.fulfill({ status: 200, contentType: "text/html", body: "<title>Fora do site</title>" });
    });
    // O teste da página 404 pede de propósito um endereço que não existe.
    const deProposito = (url: string) => url.includes("nao-existe");
    page.on("console", (m) => { if ((m.type() === "error" || m.type() === "warning") && !deProposito(m.location().url)) problemas.push(`Consola: ${m.text()}`); });
    page.on("pageerror", (e) => problemas.push(`Erro: ${e.message}`));
    page.on("response", (r) => { if (r.status() >= 400 && !deProposito(r.url())) problemas.push(`${r.status()}: ${r.url()}`); });
    await usar(problemas);
    expect(problemas, "consola e rede limpas").toEqual([]);
  }, { auto: true }],
});
export { expect };

export const artigos = (page: Page) => page.getByRole("region", { name: "Artigos" });
export const contagem = (page: Page) => artigos(page).getByRole("status").first();
export const cartao = (page: Page, nome: string) => artigos(page).getByRole("article").filter({ has: page.getByRole("link", { name: nome, exact: true }) });

/** Páginas pedidas pelo próprio navegador, para o teste valer também contra o site publicado. */
export const pedir = (page: Page, enderecos: string[]) =>
  page.evaluate((lista) => Promise.all(lista.map(async (e) => { const r = await fetch(e); return { estado: r.status, html: await r.text() }; })), enderecos);

/** Junta artigos à encomenda a partir das respectivas páginas. */
export async function juntar(page: Page, ...ids: string[]) {
  for (const id of ids) {
    await page.goto(`pecas/${id}/`);
    await page.getByRole("button", { name: "Juntar à encomenda", exact: true }).click();
    await expect(page.getByRole("link", { name: "Ver encomenda" })).toBeVisible();
  }
}

/** Lê a mensagem de uma ligação do WhatsApp, tal como o telemóvel a vai abrir. */
export function lerWhatsApp(href: string | null) {
  const url = new URL(href ?? "");
  return { numero: url.pathname.slice(1), servidor: url.host, texto: url.searchParams.get("text") ?? "" };
}
