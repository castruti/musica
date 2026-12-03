# Presente Musical Interativo ✦

Uma experiência web para presentear alguém com uma música: céu noturno animado, um player feito sob medida, a letra aparecendo junto com a música e uma mensagem que surge no final.

Configurado para **"Só Nós Dois", de Tim Bernardes**, com a capa já incluída.

Feito com HTML, CSS e JavaScript puro. Não tem backend nem dependências, e funciona em qualquer hospedagem estática (como o GitHub Pages).

```
presente-musical/
├── index.html      → estrutura da página
├── style.css       → visual e animações
├── script.js       → funcionamento + CONFIGURAÇÃO (no topo)
├── README.md
└── assets/
    ├── capa.jpg    → já incluída
    └── musica.mp3  → você adiciona
```

---

## 1. Personalizar os textos

Tudo fica num lugar só: o objeto `CONFIG`, logo no começo do **`script.js`**.

```js
const CONFIG = {
  pageTitle: 'Para você',

  intro: {
    eyebrow: 'um presente para você',
    phrase: 'Tenho algo para você...',      // frase da tela inicial
    button: 'Abrir minha surpresa',
    hint: 'Aumente o volume ou use fones de ouvido',
  },

  song: {
    title: 'Só Nós Dois',                    // nome da música
    artist: 'Tim Bernardes',                 // nome do artista
    file: 'assets/musica.mp3',               // caminho do áudio (.mp3 ou .m4a)
    cover: 'assets/capa.jpg',                // capa ('' = capa ilustrada)
  },

  lyrics: {
    text: `...`,                             // letra (veja a seção 3)
    offset: 0,                               // ajuste fino do tempo da letra
  },

  finale: {
    message: `Sua mensagem aqui...`,         // mensagem final
    signature: '— com todo o meu carinho',   // assinatura ('' para esconder)
    ...
  },
};
```

**Para escrever a mensagem final em parágrafos**, deixe uma linha em branco entre eles (a mensagem fica entre crases, então dá pra quebrar a linha à vontade):

```js
message: `Primeiro parágrafo da mensagem.

Segundo parágrafo, que aparece logo depois.

E o terceiro.`,
```

> Cuidado só para não apagar as aspas `' '` ou as crases `` ` ` ``, nem as vírgulas no fim das linhas.

---

## 2. Adicionar a música

> **Sobre o Apple Music:** as músicas baixadas pelo Apple Music são protegidas (DRM) e não funcionam fora do app. Você precisa de um arquivo de áudio comum que seja seu. Por exemplo, comprando a faixa na **iTunes Store**, que entrega um arquivo **`.m4a`** sem proteção, que funciona em todos os navegadores. Nesse caso, use `musica.m4a` e ajuste `song.file: 'assets/musica.m4a'`.

1. Renomeie o arquivo para **`musica.mp3`** (só letras minúsculas, sem espaços nem acentos).
2. Coloque o arquivo dentro da pasta **`assets/`**.
3. Pronto. Se preferir outro nome, ajuste `song.file` no `CONFIG`.

Dicas:
- Um MP3 de **128 a 192 kbps** é suficiente e carrega rápido no celular (uma música de 4 minutos fica com uns 4 a 6 MB).
- O GitHub aceita arquivos de até 25 MB pelo navegador.
- Se a música não for encontrada, o player mostra um aviso explicando onde colocar o arquivo, e a mensagem final continua acessível.

## 3. Adicionar a letra sincronizada

A letra aparece no player, linha por linha, acompanhando a música. A linha atual fica em destaque e a lista rola sozinha. Tocando em **LETRA**, a capa recolhe e a letra ocupa o espaço. Com a letra expandida, tocar numa linha pula a música para aquele trecho.

A letra não vem incluída porque é protegida por direitos autorais. No lugar dela há linhas provisórias, entre parênteses, explicando o que fazer. Para colocar a letra:

**Passo 1. Cole a letra no `CONFIG`**, uma linha por verso, sem os tempos:

```js
lyrics: {
  text: `
Primeiro verso da música
Segundo verso da música
...
`,
  offset: 0,
},
```

**Passo 2. Marque os tempos com a ferramenta de sincronização.** Abra o site com `?sincronizar` no fim do endereço:

- no computador: `http://localhost:8000/?sincronizar` (veja a seção 5)
- ou no site publicado: `https://SEU-USUARIO.github.io/REPOSITORIO/?sincronizar`

Toque em **Começar**: a música toca do início. Toque em **Marcar** (ou aperte a barra de espaço no computador) no instante em que cada linha começa a ser cantada. Errou? **Desfazer** volta uma linha e recua a música um pouquinho.

**Passo 3. Teste e copie.** No fim, toque em **Testar no player** para ver como ficou. Se estiver bom, volte, toque em **Copiar** e cole o resultado no lugar do texto de `lyrics.text`. Vai ficar assim:

```
[00:12.40] Primeiro verso da música
[00:17.85] Segundo verso da música
```

Dicas:
- Se a letra inteira estiver um pouco atrasada ou adiantada, ajuste `offset` (ex.: `0.3` faz cada linha aparecer 0,3 s antes; `-0.3`, depois).
- Dá para corrigir um verso à mão, mudando só o tempo entre colchetes.
- Uma linha só com o tempo, como `[02:10.00]`, vira uma pausa instrumental (`• • •`).
- Se você já tiver um arquivo `.lrc` da música, pode colar o conteúdo direto.
- Para esconder a letra, deixe `text: ''`.

## 4. Trocar a imagem de capa

A foto já está em `assets/capa.jpg`. Para trocar:

1. Escolha uma foto ou imagem, de preferência **quadrada** (ex.: 800×800 px).
2. Salve como **`capa.jpg`** dentro de **`assets/`** (para outro nome ou formato, como `.png` ou `.webp`, ajuste `song.cover`).
3. Tente manter o arquivo abaixo de ~300 KB para carregar rápido.

Sem imagem, o player mostra uma capa ilustrada (um planeta sob o céu noturno, feita em CSS), então não fica nenhum espaço vazio.

---

## 5. Testar no computador

- **Jeito mais simples:** dê dois cliques no `index.html`. Tudo funciona, mas os efeitos seguem um ritmo próprio em vez de reagir à música, porque o navegador bloqueia a leitura do áudio em arquivos locais.
- **Para ver os efeitos reagindo à música:** rode um servidor local dentro da pasta do projeto:
  ```bash
  python -m http.server 8000
  ```
  e abra `http://localhost:8000`. (No VS Code, a extensão *Live Server* faz o mesmo.)
- **Para testar como no celular:** no Chrome, aperte `F12` e depois `Ctrl+Shift+M` para ativar o modo dispositivo.

---

## 6. Publicar grátis no GitHub Pages

1. Crie uma conta em [github.com](https://github.com), se ainda não tiver.
2. Clique em **New repository** (botão **+** no canto superior direito).
   - Escolha um nome **discreto**, já que ele aparece no link (ex.: `estrelas` ou `para-voce`).
   - Deixe o repositório **Public**: no plano gratuito, o GitHub Pages só funciona com repositórios públicos.
   - Clique em **Create repository**.
3. Na página do repositório, clique em **uploading an existing file**.
4. Arraste **o conteúdo** da pasta do projeto: `index.html`, `style.css`, `script.js`, `README.md` e a pasta `assets` com a música e a capa. O `index.html` precisa ficar na raiz do repositório, não dentro de outra pasta.
5. Clique em **Commit changes**.
6. Vá em **Settings → Pages**.
   - Em *Source*, escolha **Deploy from a branch**.
   - Em *Branch*, selecione **main** e a pasta **/ (root)**, e clique em **Save**.
7. Espere de 1 a 2 minutos e recarregue a página. O link vai aparecer lá em cima, no formato:
   ```
   https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/
   ```
8. Abra o link no seu próprio celular antes de mandar para ela. 💌

**Para atualizar depois:** entre no repositório, clique no arquivo, depois no ícone de lápis (ou em *Add file → Upload files* para substituir) e faça um novo commit. O site se atualiza em cerca de 1 minuto.

### Cuidados importantes
- **Maiúsculas e minúsculas fazem diferença** no GitHub Pages: `Musica.MP3` não é o mesmo que `musica.mp3`. Se a música tocar no computador mas não no site publicado, quase sempre o problema é esse.
- O site é público para quem tiver o link, mas não aparece no Google: a página já vem com `noindex`.
- **Prévia do link no WhatsApp:** o título e a descrição que aparecem quando você manda o link ficam nas tags `og:title` e `og:description`, no começo do `index.html`. Edite lá se quiser.

---

## Como a experiência funciona

| Etapa | O que acontece |
|---|---|
| Tela inicial | Céu animado, a frase surge letra por letra e o botão aparece. O toque no botão libera o áudio, como os navegadores de celular exigem. |
| Player | Play/pause, voltar e avançar 10 s, barra de progresso arrastável, tempo atual e total, volume (quando o aparelho permite) e visualizador animado. A música também aparece nos controles da tela de bloqueio. |
| Letra | A linha cantada no momento fica em destaque e a lista rola sozinha. Tocando em "Letra", ela expande; tocar numa linha pula para aquele trecho. |
| Durante a música | Estrelas em movimento, partículas flutuantes, estrelas cadentes ocasionais e brilho da capa e da nebulosa pulsando com o som. |
| Final | Quando a música termina, o céu escurece e desacelera, uma linha de luz se abre e a mensagem aparece palavra por palavra. Também dá para abrir a mensagem a qualquer momento pelo botão **"Ler a mensagem agora"**, e a música continua tocando. |

### Notas técnicas
- **Efeitos reativos:** com a página publicada (https) em Android e computadores, os efeitos usam a Web Audio API para acompanhar a música de verdade. **No iPhone**, eles seguem um ritmo próprio de propósito: no iOS, o áudio que passa pela Web Audio API fica mudo quando o iPhone está no modo silencioso, e isso garante que a música sempre toque.
- **Volume no iPhone:** o iOS não deixa sites controlarem o volume (só os botões do aparelho), então o controle de volume fica oculto por lá.
- **Movimento reduzido:** se o celular estiver com "Reduzir movimento" ativado, o céu fica parado e os textos aparecem com um fade simples.
- **Desempenho:** todo o fundo é desenhado em um único `<canvas>`, a quantidade de estrelas e partículas se ajusta ao tamanho da tela e a animação pausa quando a aba não está visível.
- **Fontes:** Cormorant Garamond e Manrope, carregadas do Google Fonts. Sem internet, o navegador usa fontes parecidas do sistema.
