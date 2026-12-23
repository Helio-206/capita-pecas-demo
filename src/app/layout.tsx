import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { AntesDeCarregar } from "@/componentes/AntesDeCarregar";
import { ANTES_DE_TUDO } from "@/componentes/apontar";
import { Avisos } from "@/componentes/Avisos";
import { BarraInferior } from "@/componentes/BarraInferior";
import { FaixaDemonstracao } from "@/componentes/FaixaDemonstracao";
import { FormasDaMarca } from "@/componentes/marca/FormasDaMarca";
import { DialogoPesquisa } from "@/componentes/pesquisa/DialogoPesquisa";
import { Rodape } from "@/componentes/Rodape";
import { Topo } from "@/componentes/Topo";
import { ficheiro } from "@/caminho";
import "./globals.css";

const titulos = localFont({
  src: "../fontes/anybody-titulos.woff2",
  weight: "850",
  variable: "--fonte-titulo",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "60% 150%" }],
});
const texto = localFont({ src: "../fontes/saira-texto.woff2", weight: "400 700", variable: "--fonte-texto", display: "swap" });

const ENDERECO = process.env.SITE_URL ?? "http://localhost:3000";
const descricao = "Demonstração de loja digital: escolha a peça, diga qual é a viatura e o pedido segue já escrito para o WhatsApp da loja.";

export const metadata: Metadata = {
  metadataBase: new URL(ENDERECO),
  title: { default: "Capita Peças Comercial (demonstração)", template: "%s | Capita Peças (demonstração)" },
  description: descricao,
  // Enquanto for demonstração, os motores de busca não a devem mostrar.
  robots: { index: false, follow: false },
  icons: { icon: [{ url: ficheiro("/icone.svg"), type: "image/svg+xml" }, { url: ficheiro("/icone-192.png"), sizes: "192x192" }], apple: ficheiro("/icone-180.png") },
  manifest: ficheiro("/manifesto.webmanifest"),
  openGraph: {
    type: "website",
    locale: "pt_AO",
    siteName: "Capita Peças (demonstração)",
    title: "Damos vida à sua viatura",
    description: descricao,
    images: [{ url: ficheiro("/partilha.jpg"), width: 1200, height: 630, alt: "Motor dentro da engrenagem vermelha da Capita Peças" }],
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#0f223d", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-AO" className={`${titulos.variable} ${texto.variable}`} data-scroll-behavior="smooth">
      <body>
        <script dangerouslySetInnerHTML={{ __html: ANTES_DE_TUDO }} />
        <FormasDaMarca />
        <a href="#conteudo" className="botao botao-tinta fixed top-2 left-2 z-60 -translate-y-24 focus:translate-y-0">Saltar para o conteúdo</a>
        <FaixaDemonstracao />
        <Topo />
        <main id="conteudo" tabIndex={-1} className="outline-none">{children}</main>
        <Rodape />
        <BarraInferior />
        <DialogoPesquisa />
        <Avisos />
        <AntesDeCarregar />
      </body>
    </html>
  );
}
