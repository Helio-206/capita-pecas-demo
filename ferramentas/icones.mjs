// Faz os ícones PNG a partir de public/icone.svg:  npm run icones
import sharp from "sharp";

const origem = "public/icone.svg";
for (const lado of [192, 512]) await sharp(origem, { density: 72 * (lado / 64) * 1.2 }).resize(lado, lado).png({ compressionLevel: 9 }).toFile(`public/icone-${lado}.png`);
// O iPhone recorta ele próprio os cantos e não aceita transparência.
await sharp(origem, { density: 260 }).resize(180, 180).flatten({ background: "#ffffff" }).png({ compressionLevel: 9 }).toFile("public/icone-180.png");
// O Android recorta em círculo ou gota: o desenho fica dentro dos 80% centrais.
await sharp(origem, { density: 500 }).resize(400, 400).extend({ top: 56, bottom: 56, left: 56, right: 56, background: "#ffffff" }).flatten({ background: "#ffffff" }).png({ compressionLevel: 9 }).toFile("public/icone-recorte-512.png");
console.log("Ícones prontos: 180, 192 e 512 px");
