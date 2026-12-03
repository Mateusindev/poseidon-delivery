# Poseidon Bistrô & Café — Delivery

Site de delivery do **Poseidon Bistrô & Café** (Messejana, Fortaleza/CE).
100% estático (sem backend): o cliente monta o pedido e ele é enviado pronto pelo **WhatsApp**.

**Stack:** Vite + React + TypeScript + Tailwind CSS v4 + Zustand (carrinho persistido em `localStorage`).

## Como rodar

```bash
npm i && npm run dev     # http://localhost:5173
npm run build            # checagem de tipos + build de produção em dist/
npm run preview          # serve o build localmente
npm run lint             # ESLint
```

Requer Node 20.19+ (ou 22.12+).

## Como editar

### Cardápio, preços e fotos → `cardapio-poseidon.json`
É a **fonte única** dos itens. Basta editar e rodar de novo (o build valida o formato contra os tipos de `src/types/menu.ts`).

- `preco` do item = menor preço (“a partir de”).
- Grupos de opções: `min: 1` = obrigatório; `max > 1` = múltipla escolha com limite (o cliente usa contadores).
- Opção com `preco` = **preço final** do item (ex.: tamanhos). Opção com `adicional` = **soma** ao preço.
- `tags`: `mais_vendido` (entra no carrossel “Mais pedidos”), `novidade`, `+18` (exige confirmação de maioridade no checkout).
- A categoria **“Mais pedidos no Poseidon”** só alimenta o carrossel; ela não aparece como seção duplicada.
- Pedido mínimo, WhatsApp, logo, banner, endereço e taxas por km também vêm do bloco `loja` do JSON.

### Horários, contato e regras → `src/config/store.ts`
- `OPENING_HOURS`: horários por dia da semana (aceita mais de um turno por dia; lista vazia = fechado).
  > ⚠️ **TODO:** confirmar com o dono. Padrão atual: seg–sáb 06:30–23:00, dom 06:30–18:00.
- `STORE`: WhatsApp, pedido mínimo, retirada, dias de agendamento, antecedência e intervalo dos horários agendados, **Instagram** (`instagramUrl`/`instagramHandle` — vazio = oculto no rodapé).
- `DELIVERY_BANDS`: faixas de distância e taxas (lidas de `taxa_entrega_por_km`).
- `PAYMENT_METHODS`: formas de pagamento exibidas no checkout.

O status **Aberto/Fechado** e os horários de agendamento usam sempre o fuso `America/Fortaleza`, independentemente do fuso do celular do cliente.

### Visual → `src/index.css`
Cores (areia, azul-petróleo, dourado), fontes e animações ficam no bloco `@theme`.

### SEO → `seo.ts`
Gera no build o `<title>`, description, Open Graph, favicon (logo) e o JSON-LD `Restaurant` com o cardápio completo.
> **TODO:** após o deploy, troque `SITE_URL` pelo domínio final.

## Deploy na Vercel

1. Suba o projeto para um repositório no GitHub/GitLab/Bitbucket.
2. Em [vercel.com/new](https://vercel.com/new), importe o repositório. A Vercel detecta o Vite sozinha:
   - Build command: `npm run build`
   - Output directory: `dist`
3. Clique em **Deploy**. A cada `git push` um novo deploy é feito.

Alternativa via CLI: `npm i -g vercel && vercel` (e `vercel --prod` para produção).

## Estrutura

```
cardapio-poseidon.json      # dados do cardápio (fonte única)
seo.ts                      # meta tags + JSON-LD gerados no build
src/
  config/store.ts           # horários, contato, taxas, pagamentos
  data/menu.ts              # normaliza o JSON (ids, destaques, preço "a partir de")
  types/menu.ts             # tipos do JSON e do modelo da UI
  lib/                      # horários/fuso, preços, mensagem do WhatsApp, ViaCEP, texto
  store/                    # Zustand: carrinho, dados do checkout, estado da UI
  hooks/                    # focus trap/diálogo, scroll-spy, status da loja, reduced-motion
  components/               # Header, Hero, CategoryNav, SearchBar, HighlightsCarousel,
                            # MenuSection, ProductCard, ProductModal, CartDrawer,
                            # CartButton, CheckoutForm, Footer, ui/*
```

## Como funciona o pedido

1. Cliente escolhe itens (opções, observação, quantidade) → sacola.
2. Sacola bloqueia a finalização abaixo do pedido mínimo.
3. Checkout em 3 etapas: **dados** (entrega com CEP via ViaCEP + faixa de distância, ou retirada) → **quando** (agora ou agendado em até 30 dias, dentro do horário) → **pagamento** (PIX, crédito, débito, dinheiro com troco; confirmação +18 se necessário).
4. Abre `https://wa.me/5585999559698?text=…` com a mensagem formatada. Nome, telefone e endereço ficam salvos no aparelho para o próximo pedido.

> A mensagem não usa emojis de propósito: o redirecionamento do `wa.me` corrompe caracteres fora do BMP.
