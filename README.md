# Capita Peças, loja digital de demonstração

Demonstração de uma loja digital para a Capita Peças Comercial, loja de motores, peças e acessórios automóveis em Luanda. **Não é o site oficial.** Não foi encomendada nem aprovada pela Capita.

**Abrir a demonstração:** <https://helio-206.github.io/capita-pecas-demo/>

![Cinco ecrãs de telemóvel: início, motor aberto com peças numeradas, pesquisa, mensagem pronta para o WhatsApp e pedidos do lado da loja](docs/capturas/telemovel.jpg)

![Quatro ecrãs de computador: início, motor aberto com os pistões escolhidos, encomenda completa e pedidos arrumados por estado](docs/capturas/computador.jpg)

Quem compra escolhe a peça, diz qual é a viatura e o pedido abre no WhatsApp já escrito. Quem vende recebe tudo de uma vez: peça, referência, quantidade, viatura e entrega.

## O que faz

| Página | Para quê |
| --- | --- |
| Início | Pesquisa imediata, motor que se abre em 14 peças numeradas, peças do cartaz da loja, morada e horário, com os feriados nacionais |
| Catálogo | Pesquisa que aceita erros, acentos e plurais, filtros por categoria e tipo de peça, ordenação, endereço partilhável |
| Página da peça | Imagens, referência, preço ou "Preço sob consulta", sinais de avaria, o que confirmar antes de comprar |
| Consultar por viatura | Marca, modelo, ano e referência numa só pergunta para o vendedor. Nunca afirma que uma peça serve |
| Encomenda | Quantidades, viatura, entrega ou levantamento, mensagem à vista antes de abrir o WhatsApp. Fica guardada no telemóvel |
| Administração | Pedidos arrumados por estado a partir da mensagem do WhatsApp. Artigos, preços, fotografias, contactos e horário. Grava só nesse navegador e exporta os ficheiros de dados |

O que é real e o que é exemplo está em [docs/dados-e-fontes.md](docs/dados-e-fontes.md) e na própria demonstração, em "O que é real aqui".

## Correr no computador

Precisa do Node.js 20.9 ou mais recente.

```bash
npm ci
npm run dev
```

Abre em <http://localhost:3000>.

## Actualizar a loja

Os dados estão todos na pasta `dados/`. Mudar um preço é mudar um número em `dados/catalogo.json`. O guia, passo a passo, está em [docs/como-actualizar.md](docs/como-actualizar.md).

## Testar

```bash
npm run lint
npm run tipos
npm test
npm run build
npm run test:e2e
```

Os testes de navegador usam a versão compilada, em três tamanhos de ecrã. Para os correr contra o site publicado, use `URL_PUBLICO`. O que cobrem e o último resultado estão em [docs/testes.md](docs/testes.md).

## Publicar

O site é uma pasta de ficheiros (`out/`). Não precisa de servidor nem de base de dados.

- **GitHub Pages:** cada alteração em `main` é verificada, compilada e publicada no ramo `gh-pages` por `.github/workflows/publicar.yml`.
- **Cloudflare Pages:** comando `npm run build`, pasta `out`, sem `BASE_PATH`.
- **Domínio próprio:** defina `SITE_URL` com o endereço final, para a imagem de partilha apontar para o sítio certo.

Enquanto for demonstração, o site pede aos motores de busca que não o mostrem (`robots` em `src/app/layout.tsx`).

## Como está organizado

```text
dados/              catálogo, loja e viaturas (JSON)
src/dominio/        regras: pesquisa, encomenda, mensagem, pedidos, horário, compatibilidade, validação com Zod
src/estado/         encomenda, viatura, pedidos e rascunho guardados no navegador
src/componentes/    interface, uma pasta por área
src/app/            páginas
ferramentas/        imagens, ícones e servidor local
e2e/                testes de navegador
```

Next.js com exportação estática, TypeScript e Tailwind CSS. As animações são CSS e transições do próprio navegador, sem biblioteca de animação.

## Direitos

- O nome e o logótipo pertencem à Capita Peças Comercial. O logótipo foi redesenhado a partir da imagem pública de perfil, só para esta demonstração.
- As imagens das peças foram modeladas em 3D para este projecto.
- As letras Anybody e Saira têm licença SIL Open Font License, incluída em `src/fontes/`.
