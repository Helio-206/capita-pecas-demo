import type { Metadata } from "next";
import { Assistente } from "@/componentes/assistente/Assistente";

export const metadata: Metadata = { title: "Consultar por viatura", description: "Indique marca, modelo, ano e a peça. A pergunta segue escrita para o vendedor confirmar a compatibilidade." };

export default function PaginaAssistente() {
  return <Assistente />;
}
