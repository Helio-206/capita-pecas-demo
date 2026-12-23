# Testes

Resultado da última bateria completa, a 23 de Dezembro de 2026, sobre a versão compilada para publicação.

| Verificação | Resultado |
| --- | --- |
| Tipos (TypeScript) e regras de código (ESLint) | Sem erros nem avisos |
| Testes das regras (Vitest) | 224 passaram, 0 falharam |
| Testes no navegador (Playwright, Chromium), em telemóvel, tablet e computador | 287 passaram, 0 falharam. Outros 37 não correram, porque são próprios de outro tamanho de ecrã |
| Os mesmos testes, contra o site publicado | 287 passaram, 0 falharam |
| Compilação de produção | Sem erros |
| Percurso de compra noutros navegadores | Chrome 104, Chrome 106 e WebKit (o motor do Safari): 13 passos em 13 |
| Ligações dentro do site | 535 endereços seguidos em 62 páginas, nenhum partido |

## Desempenho

Lighthouse, com telemóvel e rede móvel lenta simulados. O início é a mediana de cinco medições.

| Página | Desempenho | Acessibilidade | Boas práticas |
| --- | --- | --- | --- |
| Início | 98 | 100 | 100 |
| Catálogo | 98 | 100 | 100 |
| Página da peça | 99 | 100 | 100 |
| Encomenda | 95 | 100 | 100 |
| Administração | 100 | 100 | 100 |

A nota de SEO fica baixa de propósito: enquanto for demonstração, o site pede aos motores de busca que não o mostrem.

## O que os testes cobrem

- **Início:** pesquisa imediata, motor que abre ao deslizar a página ou com o botão, ligação de cada um dos catorze números à peça certa, horário com a hora de Luanda.
- **Catálogo:** pesquisa com erros de escrita, sem acentos, no plural e com a viatura na mesma frase; filtros, ordenação, endereço partilhável, estado sem resultados.
- **Consulta por viatura:** marca, modelo, ano e referência. Verifica também que o site nunca diz que uma peça serve.
- **Encomenda:** juntar, mudar quantidades, retirar, repor, e tudo guardado depois de fechar a página.
- **Mensagem do WhatsApp:** número da loja, artigos, quantidades, preços, viatura e entrega, lidos na própria ligação. Nada é enviado.
- **Administração:** pedidos por estado, artigos, preços, fotografias, contactos, exportar e importar.
- **Todas as páginas:** nenhum erro na consola, nenhuma imagem em falta, nenhum pedido a servidores de fora, nada a sair do ecrã nos três tamanhos e com as letras ao dobro, regras de acessibilidade WCAG 2.2 AA (axe).
- **Situações difíceis:** telemóveis de 320 píxeis, telemóvel deitado, uso só com o teclado, movimento reduzido, e toques feitos antes de a página acabar de carregar.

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
