// Prepara as imagens do site.
//   npm run imagens -- <pasta com originais>
// Cada ficheiro (PNG, JPG ou WebP) dá origem a AVIF e WebP em três larguras, em public/img/pecas,
// e a uma entrada em src/gerado/imagens.json. O nome do ficheiro é o nome usado em dados/catalogo.json.
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { parse, resolve } from "node:path";
import sharp from "sharp";

const LARGURAS = [240, 480, 960];
const origem = resolve(process.argv[2] ?? "imagens");
const destino = resolve("public/img/pecas");
const indice = resolve("src/gerado/imagens.json");

await mkdir(destino, { recursive: true });
const registo = JSON.parse(await readFile(indice, "utf8").catch(() => "{}"));
const ficheiros = (await readdir(origem)).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).sort();
if (!ficheiros.length) { console.error(`Não há imagens em ${origem}`); process.exit(1); }

let bytes = 0;
async function tratar(ficheiro) {
  const { name } = parse(ficheiro);
  const imagem = sharp(resolve(origem, ficheiro)).rotate();
  const { width, height } = await imagem.metadata();
  const larguras = LARGURAS.filter((l) => l <= width || l === LARGURAS[0]);
  for (const l of larguras) {
    const base = imagem.clone().resize({ width: l, kernel: "lanczos3" });
    const [avif, webp] = await Promise.all([
      base.clone().avif({ quality: 54, effort: Number(process.env.ESFORCO ?? 5) }).toFile(`${destino}/${name}-${l}.avif`),
      base.clone().webp({ quality: 76, alphaQuality: 80, effort: Number(process.env.ESFORCO ?? 5) }).toFile(`${destino}/${name}-${l}.webp`),
    ]);
    bytes += avif.size + webp.size;
  }
  registo[name] = { largura: width, altura: height, larguras };
}
for (let i = 0; i < ficheiros.length; i += 3) await Promise.all(ficheiros.slice(i, i + 3).map(tratar));

await writeFile(indice, `${JSON.stringify(Object.fromEntries(Object.entries(registo).sort()), null, 1)}\n`);
console.log(`${ficheiros.length} imagens prontas, ${(bytes / 1024 / 1024).toFixed(1)} MB no total`);
