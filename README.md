# ARKON — Loja de Relógios Esqueletizados

Site estático (HTML + CSS + JS puro + GSAP via CDN), tema cinza chumbo. Abra o `index.html` no navegador (requer internet para fontes e GSAP).

## FOTOS DO PRODUTO — IMPORTANTE

Salve as fotos reais na pasta `img/` com EXATAMENTE estes nomes:

| Arquivo | Foto |
|---|---|
| `img/arkon-silver.jpg` | Relógio prata com pulseira de borracha (fundo bege) |
| `img/arkon-phantom.jpg` | Relógio todo preto (fundo bege) |
| `img/arkon-steel.jpg` | Relógio com bracelete de aço (fundo preto) |
| `img/arkon-hero.jpg` | Foto em ângulo do relógio prata (fundo preto) — usada no topo |
| `img/arkon-macro.jpg` | Close das engrenagens — usada na seção Engenharia |
| `img/arkon-blueprint.jpg` | Vista explodida sobre desenho técnico — seção editorial |
| `img/arkon-logo.jpg` | Monograma AK — seção A Marca |

Se alguma foto faltar, o site usa automaticamente um desenho SVG no lugar (fallback), sem quebrar.

## Estrutura

- `index.html` — página única
- `css/style.css` — cores centralizadas nas variáveis `:root`
- `js/products.js` — catálogo (nome, preço, compareAt, estoque, fotos)
- `js/app.js` — carrinho, modal, quick-add, estoque
- `js/effects.js` — animações (GSAP ScrollTrigger, relógio em tempo real, cursor)

## Como editar

- **Produtos/estoque**: `js/products.js` (estoque 0 = esgotado)
- **Cores**: variáveis em `css/style.css` (`--bg`, `--glow`, `--gold`...)
- **Parcelamento exibido**: `INSTALLMENTS` em `js/products.js`

## Integração de pagamento (próxima etapa)

Botão "Finalizar compra" é placeholder — ver `checkout()` em `js/app.js`.
