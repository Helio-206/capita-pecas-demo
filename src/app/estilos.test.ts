import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

/** Tira os blocos @supports e os que só valem em ecrãs largos. */
function soTelemovelSemRede(css: string): string {
  let saida = css.replace(/\/\*[\s\S]*?\*\//g, "");
  for (let inicio; (inicio = saida.search(/@supports[^{]*\{|@media \(min-width: 64rem\)[^{]*\{/)) >= 0; ) {
    let fundo = 0;
    let fim = saida.indexOf("{", inicio);
    do { if (saida[fim] === "{") fundo++; if (saida[fim] === "}") fundo--; fim++; } while (fundo > 0);
    saida = saida.slice(0, inicio) + saida.slice(fim);
  }
  return saida;
}

// Um Android com o Chrome 106 ou um iPhone com o iOS 15 deita fora qualquer medida que tenha estas unidades, e o motor da entrada fica sem altura.
test.each(["src/app/globals.css", "src/componentes/inicio/palco.css"])("%s: no telemóvel, nada depende de unidades que um aparelho antigo não conhece", (ficheiro) => {
  expect(soTelemovelSemRede(readFileSync(ficheiro, "utf8")).match(/[^;{}]*\d(svh|dvh|lvh|cqw|cqh|cqi|cqb)\b[^;{}]*/g) ?? []).toEqual([]);
});
