import type { Metadata } from "next";
import { Administracao } from "@/componentes/admin/Administracao";

export const metadata: Metadata = { title: "Administração", description: "Mude preços, fotografias, artigos e contactos. Nesta demonstração, as alterações ficam só neste navegador." };

export default function PaginaAdministracao() {
  return <Administracao />;
}
