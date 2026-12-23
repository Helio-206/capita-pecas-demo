/** A imagem da peça viaja até à engrenagem da encomenda: vê-se para onde foi. */
export function voarParaEncomenda(origem: Element | null | undefined) {
  const imagem = origem?.querySelector("img");
  if (!imagem || !imagem.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const destino = [...document.querySelectorAll<HTMLElement>("[data-destino-encomenda]")].find((e) => e.checkVisibility?.() ?? e.offsetParent);
  if (!destino) return;
  const de = imagem.getBoundingClientRect();
  const para = destino.getBoundingClientRect();
  if (!de.width) return;

  const copia = new Image();
  copia.src = imagem.currentSrc || imagem.src;
  copia.alt = "";
  copia.setAttribute("aria-hidden", "true");
  Object.assign(copia.style, { position: "fixed", left: `${de.left}px`, top: `${de.top}px`, width: `${de.width}px`, height: `${de.height}px`, objectFit: "contain", zIndex: "60", pointerEvents: "none", willChange: "transform" });
  document.body.append(copia);

  const x = para.left + para.width / 2 - (de.left + de.width / 2);
  const y = para.top + para.height / 2 - (de.top + de.height / 2);
  const fim = Math.min(0.2, 22 / de.width);
  const viagem = copia.animate(
    [
      { transform: "none", easing: "cubic-bezier(0.2, 0, 0.4, 1)" },
      { transform: `translate(${x * 0.25}px, ${Math.min(y * 0.1, 0) - 28}px) scale(0.72)`, offset: 0.38, easing: "cubic-bezier(0.5, 0, 0.75, 0.9)" },
      { transform: `translate(${x}px, ${y}px) scale(${fim})` },
    ],
    { duration: 560 },
  );
  viagem.finished.catch(() => {}).finally(() => copia.remove());
}
