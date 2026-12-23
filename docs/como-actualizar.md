# Como actualizar a loja

Há duas maneiras. As duas mudam os mesmos ficheiros.

## Sem mexer em código

1. Abra a página **Administração**, no fundo do site.
2. Em **Artigos e preços**, mude os preços na própria lista. Para mudar o resto, toque em **Editar**. Para juntar uma peça, use **Novo artigo**.
3. Em **Loja e contactos**, mude telefones, morada e horário.
4. As alterações aparecem logo no site, mas **só nesse navegador**. Servem para ver como fica.
5. Quando estiver bem, use **Exportar catálogo** e **Exportar loja.json**.
6. Ponha os ficheiros na pasta `dados/` do projecto, por cima dos que lá estão. No GitHub, abra a pasta e use **Add file**, **Upload files**. O site publica-se sozinho em poucos minutos.

**Repor tudo** apaga as alterações do navegador e volta ao que está publicado. **Importar** lê um catálogo exportado antes e avisa se tiver erros.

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
- `imagens` são nomes de ficheiros sem extensão. O primeiro é a imagem principal.

`dados/loja.json` tem telefones, morada, horário, redes e serviços. `dados/viaturas.json` tem as marcas e os modelos do assistente.

Se um ficheiro tiver um erro, a publicação pára e o site continua como estava. A mensagem diz o artigo e o campo.

## Juntar fotografias

Ponha as fotografias numa pasta, com o nome que vão ter no catálogo, e corra:

```bash
npm run imagens -- caminho/para/a/pasta
```

O comando cria as versões leves para telemóvel. Depois escreva o nome da fotografia em `imagens`, no artigo.

Fundo claro, uma peça por fotografia e pelo menos 960 píxeis de largura dão o melhor resultado.
