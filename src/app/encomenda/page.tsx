import type { Metadata } from "next";
import { PaginaEncomenda } from "@/componentes/encomenda/PaginaEncomenda";

export const metadata: Metadata = { title: "Encomenda", description: "Reveja as peças, a viatura e a entrega. O pedido segue escrito para o WhatsApp." };

export default function Encomenda() {
  return <PaginaEncomenda />;
}
