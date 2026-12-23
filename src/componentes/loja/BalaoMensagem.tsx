/** Mostra o pedido como aparece no WhatsApp, com o texto entre asteriscos a negrito. */
export function BalaoMensagem({ texto, rolavel = false, className = "" }: { texto: string; /** Pode ficar mais alta do que o espaço: o teclado também a tem de poder deslizar. */ rolavel?: boolean; className?: string }) {
  return (
    <div className={`rounded-peca bg-bancada p-3 sm:p-4 ${className}`} {...(rolavel && { tabIndex: 0, role: "group", "aria-label": "Mensagem que segue pelo WhatsApp" })}>
      <div className="ml-auto max-w-[34rem] rounded-peca rounded-tr-[0.25rem] bg-bala px-4 py-3 text-[0.9375rem] leading-[1.45] wrap-anywhere whitespace-pre-wrap shadow-[0_1px_1px_rgb(15_34_61/0.18)]">
        {texto.split("\n").map((linha, i) => {
          const negrito = /^\*(.+)\*$/.exec(linha);
          return <span key={i} className="block min-h-[0.7em]">{negrito ? <strong className="font-bold">{negrito[1]}</strong> : linha}</span>;
        })}
      </div>
    </div>
  );
}
