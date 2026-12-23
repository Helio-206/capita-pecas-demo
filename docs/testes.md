# Testes

Resultado da última bateria completa, a 23 de Dezembro de 2026, sobre a versão compilada para publicação.

| Verificação | Resultado |
| --- | --- |
| Tipos (TypeScript) e regras de código (ESLint) | Sem erros nem avisos |
| Testes das regras (Vitest) | 224 passaram, 0 falharam |
| Testes no navegador (Playwright, Chromium), em telemóvel, tablet e computador | 284 passaram, 0 falharam. Os 37 que ficam de fora só fazem sentido noutro tamanho |
| Compilação de produção | Sem erros |
| Percurso de compra noutros navegadores | Chrome 104, Chrome 106 e WebKit (o motor do Safari): 13 passos em 13 |
| Ligações dentro do site | 392 endereços seguidos, nenhum partido |

## Desempenho

Lighthouse, com telemóvel e rede móvel lenta simulados.

| Página | Desempenho | Acessibilidade | Boas práticas |
| --- | --- | --- | --- |
| Início | 98 | 100 | 100 |
| Catálogo | 96 | 100 | 100 |
| Página da peça | 99 | 100 | 100 |
| Encomenda | 92 | 100 | 100 |
| Administração | 97 | 100 | 100 |

A nota de SEO fica baixa de propósito: enquanto for demonstração, o site pede aos motores de busca que não o mostrem.

## O que os testes cobrem

- **Início:** pesquisa imediata, motor que abre e fecha com o toque, com o teclado e ao deslizar, ligação de cada número à peça certa.
- **Catálogo:** pesquisa com erros de escrita, sem acentos, no plural e com a viatura na mesma frase; filtros, ordenação, endereço partilhável, estado sem resultados.
- **Consulta por viatura:** marca, modelo, ano e referência. Verifica também que o site nunca diz que uma peça serve.
- **Encomenda:** juntar, mudar quantidades, retirar, anular, e tudo guardado depois de fechar o navegador.
- **Mensagem do WhatsApp:** número da loja, artigos, quantidades, preços, viatura e entrega, lidos na própria ligação. Nada é enviado.
- **Administração:** pedidos por estado, artigos, preços, fotografias, contactos, exportar e importar.
- **Todas as páginas:** nenhum erro na consola, nenhuma imagem em falta, nenhum pedido a servidores de fora, nada a sair do ecrã entre 320 e 1440 pixels, letras ao dobro do tamanho, uso só com o teclado, movimento reduzido e regras de acessibilidade WCAG 2.2 AA (axe).

## O que não foi testado

- Telemóveis reais. Os tamanhos de ecrã e o toque foram simulados.
- O Safari num iPhone. Foi usado o WebKit para Linux, que é o mesmo motor mas não o mesmo programa. Por prudência, as transições entre páginas ficam desligadas nos aparelhos da Apple.
- O WhatsApp aberto num telemóvel. A ligação e o texto foram lidos e conferidos, mas nenhuma mensagem foi enviada.

## Repetir

```bash
npm run lint
npm run tipos
npm test
npm run build
npm run test:e2e
```

Contra o site publicado:

```bash
URL_PUBLICO=https://helio-206.github.io/capita-pecas-demo/ npx playwright test
```
