# Como actualizar a loja

Há duas maneiras. As duas mudam os mesmos ficheiros.

## Sem mexer em código

1. Abra a página **Administração**. A ligação está na página inicial, em **Ver o lado da loja**, e no fundo do site.
2. Em **Artigos e preços**, mude os preços na própria lista. Para mudar o resto, toque em **Editar**. Para juntar uma peça, use **Novo artigo**.
   - Um artigo novo nasce como artigo da loja. Sem fotografia, o site mostra "Sem fotografia" até haver uma.
   - Quando o preço de um exemplo é mesmo da loja, abra-o em **Editar** e, em "O que se sabe deste artigo", escolha **É um artigo da loja**. Um exemplo com preço não se publica.
   - **Mostrar na página inicial** junta o artigo às peças do cartaz.
3. Em **Loja e contactos**, mude telefones, morada, ligação do mapa e horário. Um dia sem horário aparece como "Não publicado", até se escolher **Pôr "Fechado"**.
4. As alterações aparecem logo no site, mas **só nesse navegador**. Servem para ver como fica.
5. Quando estiver bem, use **Exportar catálogo** e **Exportar contactos**. Descarregam `catalogo.json` e `loja.json`.
6. Ponha os ficheiros na pasta `dados/` do projecto, por cima dos que lá estão. No GitHub, abra a pasta e use **Add file**, **Upload files**. O site publica-se sozinho em poucos minutos.

**Repor tudo** apaga as alterações do navegador e volta ao que está publicado. **Importar** lê qualquer dos dois ficheiros exportados antes e avisa se tiver erros.

## Arrumar os pedidos

O separador **Pedidos** é uma proposta para a loja. Quando chega um pedido pelo WhatsApp, copia-se a mensagem e cola-se em **Colar uma mensagem**. Fica um cartão com a viatura, as peças e a entrega, que avança com um toque: por orçamentar, à espera do cliente, por entregar, entregue. O mesmo pedido, colado outra vez, actualiza o cartão que já existe.

Nesta demonstração a lista fica só nesse navegador e começa com três exemplos inventados, em `dados/pedidos-exemplo.json`. Para a loja a usar em vários telemóveis é preciso um sítio comum onde guardar os pedidos.

## Nos ficheiros

`dados/catalogo.json` tem os artigos. Este é um exemplo com os campos principais:

```json
{
  "id": "pastilhas-travao",
  "referencia": "DEMO-TRV-01",
  "nome": "Pastilhas de travão",
  "categoria": "travoes",
  "tipo": "pastilhas",
  "preco": null,
  "imagens": ["pastilhas", "pastilhas-2"],
  "origem": "exemplo",
  "viaturas": []
}
```

- `preco` é um número, sem pontos: `70000`. Com `null`, o site escreve "Preço sob consulta".
- `origem` é `publicado` quando o artigo é mesmo da loja, `anunciado` quando ela só mostrou esse tipo de peça, ou `exemplo`. Só com `publicado` deixa de aparecer a etiqueta "Exemplo".
- `viaturas` só se preenche quando a loja confirmou em que carros a peça serve. É o único sítio de onde o site tira essa informação.
- `imagens` são nomes de ficheiros sem extensão. O primeiro é a imagem principal. Uma lista vazia mostra "Sem fotografia".

`dados/loja.json` tem telefones, morada, horário, redes e serviços. Os dias de descanso ficam em `encerra`, de 0 (domingo) a 6 (sábado). `consultadoEm` é a data em que os contactos foram lidos nas páginas públicas: passa a `null` quando a loja os confirmar, e o aviso "Falta confirmar" desaparece. `dados/viaturas.json` tem as marcas e os modelos do assistente.

## Quando a publicação pára

Antes de publicar, os ficheiros são verificados. Se houver um problema, o site continua como estava. No GitHub, o separador **Actions** mostra um sinal vermelho, e a mensagem diz o artigo e o campo. Os casos mais comuns:

- um artigo tem preço mas ainda diz que é um exemplo;
- uma referência está repetida;
- falta uma fotografia que o catálogo menciona;
- um telefone está escrito no meio de um texto. Os telefones ficam só na lista de telefones, para mudarem em todo o lado de uma vez.

## Juntar fotografias

Ponha as fotografias numa pasta, com o nome que vão ter no catálogo, e corra:

```bash
npm run imagens -- caminho/para/a/pasta
```

O comando cria as versões leves para telemóvel. Depois escreva o nome da fotografia em `imagens`, no artigo.

Fundo claro, uma peça por fotografia e pelo menos 960 píxeis de largura dão o melhor resultado.
