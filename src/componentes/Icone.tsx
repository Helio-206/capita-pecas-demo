/** Ícones de traço, desenhados na mesma grelha de 24 e com cantos rectos como as letras do logótipo. */
const TRACOS = {
  procurar: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm4.8-1.7L20.5 20.5",
  casa: "M4 11 12 4l8 7v9h-5.5v-6h-5v6H4Z",
  catalogo: "M4 4h6.5v6.5H4Zm9.5 0H20v6.5h-6.5ZM4 13.5h6.5V20H4Zm9.5 0H20V20h-6.5Z",
  viatura: "M3 16v-4l2.2-5.5h11.3L20 11l1 1v4h-2.2M8.6 16h5.9M3 11.5h17M11.5 6.5v5M8.6 16.2a2.3 2.3 0 1 1-4.6 0 2.3 2.3 0 0 1 4.6 0Zm10.2 0a2.3 2.3 0 1 1-4.6 0 2.3 2.3 0 0 1 4.6 0Z",
  telefone: "M5 4h4l1.6 4.6-2.3 1.8a12 12 0 0 0 5.3 5.3l1.8-2.3L20 15v4a1 1 0 0 1-1 1C11 20 4 13 4 5a1 1 0 0 1 1-1Z",
  mais: "M12 5v14M5 12h14",
  menos: "M5 12h14",
  fechar: "m6 6 12 12M18 6 6 18",
  lixo: "M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5",
  certo: "m5 12.5 4.5 4.5L19 7.5",
  direita: "m9.5 6 6 6-6 6",
  esquerda: "m14.5 6-6 6 6 6",
  baixo: "m6 9.5 6 6 6-6",
  sitio: "M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.800 12 21 12 21Zm0-9a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z",
  relogio: "M12 20.500a8.500 8.500 0 1 0 0-17 8.500 8.500 0 0 0 0 17ZM12 7.500V12l3 2",
  copiar: "M9 9h11v11H9ZM5 15H4V4h11v1",
  aviso: "M12 4 2.800 20h18.400Zm0 6v4.500m0 2.500v.1",
  editar: "M4 20h4L19.500 8.500l-4-4L4 16Zm9-13 4 4",
  exportar: "M12 15V4m-4.500 4L12 3.800 16.500 8M4 14v6h16v-6",
  importar: "M12 4v11m-4.500-4 4.500 4.200L16.500 11M4 14v6h16v-6",
  repor: "M5 12a7 7 0 1 0 2.200-5.100M4.500 4v4.500H9",
  entrega: "M2.500 6h11v10h-11Zm11 4h4l3.500 3.500V16h-7.500M8 16.500a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm11 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
  loja: "M4 10v10h16V10M3 9l2-5h14l2 5c0 1.500-1.300 2.500-2.600 2.500S15.800 10.500 15.800 9c0 1.500-1.500 2.500-3.800 2.500S8.200 10.500 8.200 9c0 1.500-1.300 2.500-2.600 2.500S3 10.500 3 9Zm7 11v-5h4v5",
  imagem: "M4 5h16v14H4Zm0 11 5-5 4 4 2.500-2.500L20 17M15.500 9.500v.1",
  definicoes: "M4 7h9m5 0h2M4 17h2m5 0h9M15.500 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Zm-7 10a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z",
  abrir: "M14 4h6v6m0-6-9 9M18 14v6H4V6h6",
} as const;

export type NomeIcone = keyof typeof TRACOS | "whatsapp";

export function Icone({ nome, className: pedido = "" }: { nome: NomeIcone; className?: string }) {
  const className = /(^|\s)size-/.test(pedido) ? pedido : `size-6 ${pedido}`;
  if (nome === "whatsapp") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={`shrink-0 ${className}`} fill="currentColor">
        <path d="M12 2.500a9.400 9.400 0 0 0-8.100 14.200L2.500 21.500l4.900-1.300A9.400 9.400 0 1 0 12 2.500Zm0 17a7.700 7.700 0 0 1-3.900-1.100l-.300-.200-2.900.800.800-2.800-.200-.300A7.600 7.600 0 1 1 12 19.500Zm4.200-5.700c-.200-.100-1.400-.700-1.600-.800-.200-.100-.400-.100-.500.100l-.700.900c-.100.200-.300.200-.500.100a6.300 6.300 0 0 1-3.100-2.700c-.200-.400.200-.400.700-1.300.100-.200 0-.300 0-.400l-.700-1.700c-.200-.500-.400-.400-.500-.400h-.500c-.200 0-.400.100-.600.300-.200.200-.800.800-.800 1.900 0 1.100.800 2.200.900 2.400.100.100 1.600 2.500 4 3.500 1.500.600 2.100.700 2.800.600.400-.100 1.400-.600 1.600-1.100.200-.500.200-1 .100-1.100 0-.100-.200-.200-.600-.300Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={TRACOS[nome]} />
    </svg>
  );
}
