# Kithara · agência de eventos musicais

Site da Kithara (B2B: eventos para empresas, tecnologia, palestras e workshops para empresas, escolas e universidades), agência de eventos musicais de São Paulo e região, com operação em Minas Gerais e no Rio de Janeiro (eventos para empresas, de 150 a 500 pessoas). A Kithara fala em "nós"; o Pablo Carvalho aparece como founder e tem uma área própria em `/pablo/`. É um site estático em HTML, CSS e JS puros, sem framework e sem etapa de build.

| Rota | Arquivo | O que é |
|---|---|---|
| `/` | `index.html` | Home da agência: abertura com a cena do evento e o checklist do dia (exemplo), a noite (I), por que a Kithara (II, operação e founder), como funciona em 4 etapas com quem faz cada uma (III), formatos com ficha técnica em abas (IV), case (V), perguntas rápidas e contato. Palestras ficam em `/palestras/`, tecnologia em `/tecnologia/`, próximo festival no fim de `/cases/` |
| `/cases/` | `cases/index.html` | Case ThanatoFest: ficha do evento, artistas e vídeos ao vivo com filtro |
| `/tecnologia/` | `tecnologia/index.html` | Oferta de tecnologia para negócios da música |
| `/palestras/` | `palestras/index.html` | Palestras e workshops para empresas, escolas e universidades (temas, formatos e contato). Página própria no menu e na navegação lateral |
| `/sobre/` | `sobre/index.html` | A Kithara (origem do nome) e o founder |
| `/pablo/` | `pablo/index.html` | Mini-site do Pablo (B2C), com cabeçalho e rodapé próprios: música autoral, aulas e mentoria de música, "por dentro" das canções, "toque comigo" e criação/arranjo. Fora do menu da Kithara; chega-se pelo /sobre/ e pelo rodapé |
| `/materiais/recorrencias/` e `/materiais/metodo-de-estudo/` | `materiais/*/index.html` | Materiais de estudo (educação). Fora do site desde 07/12/2026: sem link no menu, rodapé ou sitemap e com `noindex`; continuam no ar só para quem já tem o link |
| `/investidores/` | `investidores/index.html` | Página para investidores (não indexada, sem link no menu, enviada no privado). Só informação pública; números e condições vão pelo WhatsApp |
| `/proposta/?p=<slug>` | `proposta/index.html` + `proposta/dados.js` | Proposta de conversa personalizada por negócio (não indexada). Dados em `dados.js`; o link da agenda vai em `KTH_AGENDA` |

`_fontes/` guarda os protótipos aprovados (referência) e não é publicado. As rotas antigas `/portfolio/` e `/apresentacao/` foram absorvidas por `/cases/`, `/sobre/` e `/pablo/`.

## Rodar localmente

```bash
python3 -m http.server 8000
```

Abra http://localhost:8000. Use um servidor; abrir o arquivo direto (`file://`) não resolve as rotas em pasta.

## Navegação

- **Menu global** (`header.kbar`): igual em todas as páginas da Kithara, com `Eventos · Cases · Tecnologia · Palestras · Sobre` e o botão dourado **Pedir proposta**. A página atual leva `aria-current="page"`. No celular, a marca, o botão e o tema ficam na primeira linha e o menu na segunda (rola na horizontal se faltar espaço); no desktop tudo fica numa linha. Para mudar um item, troque o bloco `<nav class="knav">` em **todas** as páginas (substituir em todos os arquivos).
- **Navegação lateral** (`assets/js/site.js`): o conteúdo acompanha o dedo 1:1 e a página vizinha entra pela borda como uma folha; ao soltar, decide pela distância ou pela velocidade. As páginas vizinhas são pré-carregadas (prerender no Chrome, prefetch nos outros), então a troca é instantânea. nas páginas principais (Início · Cases · Tecnologia · Palestras · Sobre, na ordem do menu; todo item do menu é uma página própria, nunca uma âncora da home; o /pablo/ fica de fora) dá para deslizar o dedo para os lados e trocar de página, com transição. No fim de cada uma aparecem os atalhos "anterior / próxima". O gesto não dispara em menus, filtros e carrosséis que já rolam na horizontal, nem perto das bordas da tela (gesto de voltar do navegador).
- **Fluidez**: sem efeito de blocos surgindo ao rolar (decisão de 07/12/2026: parecia feito por IA); barra de progresso de leitura no topo e leve parallax na lira, nas musas e nos numerais (seção 15 do CSS). Com "reduzir movimento" ligado no sistema, nada anima.
- **Índice interno** (`div.ktoc > nav.ktabs`): só nas páginas longas (`/pablo/` e `/materiais/*`), logo abaixo do menu global e com o rótulo "Nesta página". `site.js` acende a seção visível quando o índice tem `data-spy`.

## Onde editar

- **Textos**: direto no `index.html` de cada rota. Cada seção tem um comentário (`<!-- I O QUE FAZEMOS -->`, `<!-- IV TOQUE COMIGO -->` …).
- **Briefing de eventos** (ação principal, botão dourado): `tally.so/r/ArBAZB`. O mesmo formulário recebe a lista do próximo festival (marcas e artistas).
- **Outros formulários Tally**: tecnologia `tally.so/r/kbNKq6`, mentoria de música `tally.so/r/bZWKPe` (só no /pablo/). Educação que não é música (matemática, método de estudo) não entra no site.
- **Dois públicos**: tudo o que é B2B fica nas páginas da Kithara; o que é pessoa física (aulas, mentoria, toque comigo, criação) fica no /pablo/. Os dois se ligam só por um link discreto (rodapé e /sobre/ de um lado, "Kithara ↗" e o bloco de evento para empresa do outro).
- **Contatos**: WhatsApp `5512991745185`, `pablocnsantos2@gmail.com`, `@pablocarvalhosm` e o LinkedIn aparecem no contato da home, na área do Pablo e no rodapé (igual em todas). Para trocar algum, faça um "substituir em todos os arquivos".
- **Mensagens do WhatsApp**: os links são `https://wa.me/5512991745185?text=<mensagem codificada>`. As da agência começam com "Oi! Vi o site da Kithara…"; as da área do Pablo, com "Oi Pablo!…". Para gerar uma nova, rode no console do navegador `encodeURIComponent("Oi! ...")`.
- **Visual**: `assets/css/kithara.css` (tokens do tema claro Musageta e do escuro Bronze no topo; a seção 11 é o desktop ≥ 1024px). O tema fica em `assets/js/tema.js`: segue o sistema na primeira visita e salva a escolha em `localStorage("kth-mode")`.
- **Mídia**: `assets/videos/`, `assets/posters/` (um `.jpg` por vídeo, mesmo nome) e `assets/audio/`.
- **Compartilhamento**: `assets/og.png` (1200×630) e `assets/favicon.svg`. O domínio é `https://kitharatech.com/`: aparece no `canonical`, nas tags `og:`/`twitter:` de cada página, no `sitemap.xml` e no `robots.txt`. Se o domínio mudar, troque em todos esses lugares.

## Pendências (nada disto aparece no site até ser preenchido)

Os blocos de prova estão **comentados** no HTML com `<!-- PENDENTE: ... -->`, para que nada falso ou vazio apareça. Procure por `PENDENTE` nos arquivos.

| O que falta | Onde entra |
|---|---|
| Números reais do ThanatoFest (público, duração, fornecedores, alcance) | `index.html` (seção II) e `cases/index.html` (O case) |
| Depoimento de quem contratou, co-organizou ou estava no público, com autorização | `index.html` (seção II) e `cases/index.html` |
| Fotos profissionais do ThanatoFest (hoje só há frames dos vídeos) | `cases/index.html` |
| Lista de outros eventos que o Pablo organizou ou em que tocou (nome, data, local, papel) | `index.html` (bloco "Outros eventos") e `cases/index.html` (seção `#outros`) |
| Participações em podcast e gravações | `sobre/index.html` (bloco "Na mídia e em gravações") |
| Hospedar no site a análise interativa de "Naquele Banco" e a ficha da Sala de Piano (hoje estão fora do site e aparecem como "EM BREVE") | `pablo/index.html` (Materiais) |
| Link do canal no YouTube (hoje "YouTube · em breve", desativado) | `pablo/index.html` (Escute) |
| Formulário de briefing próprio para eventos de empresa, se o `ArBAZB` (shows/patrocínio) não servir | `href` do botão "Pedir proposta" em todas as páginas |
| Imagem de compartilhamento (`assets/og.png`) ainda diz "Pablo Carvalho · Kithara"; refazer com a marca da agência | `assets/og.png` |
| Publicar os formulários do Tally (`ArBAZB`, `bZWKPe`, `kbNKq6`) | Tally |

## Deploy

Tudo automático:

1. **PR aberto ou atualizado** → o GitHub Actions monta o site e publica um preview em `gh-pages/pr-preview/pr-N/`. A Hostinger puxa a `gh-pages` a cada push, então o preview abre em **https://kitharatech.com/pr-preview/pr-N/** (o link também aparece comentado no PR). Os previews ficam fora do Google (`Disallow: /pr-preview/` no `robots.txt`).
2. **Merge na main** → o mesmo workflow publica a raiz da `gh-pages`, e a Hostinger atualiza **https://kitharatech.com/**.
3. **PR fechado** → o preview é apagado.

A Hostinger tem auto-deploy da branch `gh-pages` (não da `main`): assim só vai para o ar o que o workflow monta (sem `_fontes/`, README ou `.github/`), com cache-busting.

Em cada deploy, o workflow acrescenta `?v=<commit>` aos CSS e JS de todas as páginas para driblar o cache. Como todos os caminhos são relativos, o site funciona na raiz e em subpasta.

## Outros repositórios da Kithara

Este repositório se chamava `kithara-tech.github.io` até 2026-12-07. O site é publicado pela Hostinger a partir da branch `gh-pages`; o endereço `kithara-tech.github.io` deixou de existir com o renome.

| Repositório | O que é |
|---|---|
| [`kithara-plataforma`](https://github.com/kithara-tech/kithara-plataforma) (privado) | Bot de WhatsApp, check-in, agenda de ensaio e painel das bandas — o "bot de ensaios" citado em `/tecnologia/` |
| [`kithara-conteudo`](https://github.com/kithara-tech/kithara-conteudo) (privado) | Pipeline local de edição dos vídeos de música |
