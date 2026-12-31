# Bingo

Gerador de cartelas de bingo em PDF, com 4 cartelas por folha A4, pronto para imprimir e cortar.
Tudo roda no navegador: nenhuma biblioteca e nenhum envio de dados.

## Recursos

- Total de números de 25 a 999 e até 10.000 cartelas por vez, sem repetição.
- Colunas em ordem crescente, por faixa (B 1–15, I 16–30...) ou livres.
- Equilíbrio da frequência dos números no conjunto.
- Casa do meio livre, com o desenho do índio por padrão ou outro desenho da lista.
- Título, rodapé e cor do cabeçalho.

## Estrutura

```
public/                  o que é publicado
  index.html
  indigena-cocar.svg     desenho do índio usado na prévia
  _headers               cabeçalhos de segurança (Cloudflare)
  css/
    base.css             cores, fontes e divisão da página
    formulario.css       campos e botões
    previa.css           prévia da folha e ajustes para celular
  js/
    principal.js         ponto de entrada: cliques e atualização da tela
    configuracao.js      limites, medidas e cores
    utilitarios.js       funções pequenas
    sorteio.js           criação das cartelas
    desenho/
      formas.js          formas básicas (texto, linha, círculo...)
      fonte.js           medidas da fonte do PDF
      contornos.js       curvas e contornos usados nos desenhos
      icones.js          desenhos da casa do meio
      cartela.js         montagem da cartela
    saida/
      svg.js             prévia
      pdf.js             arquivo PDF
      indio.js           traçado do índio para o PDF (gerado)
    tela/
      campos.js          leitura e validação do formulário
      resumos.js         textos de apoio
ferramentas/
  gerar-indio.js         converte o SVG do índio para o PDF
testes/                  testes automáticos
wrangler.jsonc           configuração do Cloudflare Workers
```

## Usar no computador

Os módulos JavaScript precisam de um servidor; abrir o `index.html` com dois cliques não funciona.

```
npm run dev     # abre o sistema em um endereço local
npm test        # roda os testes (Node.js 22 ou mais novo)
```

## Novo desenho na casa do meio

1. Acrescente uma função em `ICONES`, no arquivo `public/js/desenho/icones.js`.
2. Acrescente a opção com o mesmo nome na lista `icone` do `public/index.html`.

Para trocar o desenho do índio, substitua `public/indigena-cocar.svg` e rode `npm run gerar-indio`.

## Publicação

O Worker `bingo` publica a pasta `public` com `npx wrangler deploy`.
