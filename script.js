'use strict';

/* =========================================================================
   ✦  CONFIGURAÇÃO  ✦
   -------------------------------------------------------------------------
   Tudo o que você precisa personalizar está aqui. Não é preciso mexer no
   resto do código.
   ========================================================================= */
const CONFIG = {
  // Título que aparece na aba do navegador
  pageTitle: 'Para você',

  // Tela inicial
  intro: {
    phrase: 'Lembrei de voce hoje...',
    button: 'Abrir',
    hint: 'Aumente o volume ou use fones de ouvido',
  },

  // Música
  song: {
    title: 'Só Nós Dois',           // ← nome da música
    artist: 'Tim Bernardes',        // ← nome do artista
    file: 'assets/musica.mp3',      // ← caminho do arquivo de áudio (.mp3 ou .m4a)
    cover: 'assets/capa.jpg',       // ← imagem de capa ('' = usar a capa ilustrada)
  },

  // Letra sincronizada (formato LRC: [minutos:segundos.centésimos] texto)
  // • Cole a letra aqui, uma linha por verso. Pode ser SEM os tempos.
  // • Depois abra o site com ?sincronizar no fim do endereço
  //   (ex.: http://localhost:8000/?sincronizar) e marque cada linha
  //   enquanto a música toca. A ferramenta gera o texto com os tempos.
  // • Linha só com o tempo, ex.: [01:02.00], vira uma pausa instrumental (• • •).
  // • Deixe vazio ('') para esconder a letra.
  lyrics: {
    text: `
[00:00.00] Grande amor da minha vida
[00:07.78] Nunca se sinta sozinha
[00:14.34] Meu amor, eu te prometo
[00:19.05] A cada momento te fazer feliz
[00:26.88] Meu amor, eu agradeço
[00:31.36] Para sempre o dia que eu te conheci
[00:43.05] Quando à noite fizer frio
[00:49.74] Nossa cama é nosso ninho
[00:56.65] As conversas, as risadas pelas madrugadas
[01:04.39] Nunca vão ter fim
[01:08.99] Nos teus braços, meus abraços
[01:13.54] Beijos demorados antes de dormir
[01:21.87] Só nós dois, só nós dois
[01:30.35] Pra sempre eu quero estar
[01:36.32] Ao seu lado, amor
[01:41.88] Nunca em toda minha vida
[01:47.47] Sonhei nada parecido
[01:54.27] Ninguém te imaginaria
[01:59.04] Ninguém sonharia
[02:02.28] Alguém como você
[02:06.88] Se hoje a realidade
[02:11.24] É bem maior que o sonho
[02:14.36] Eu já sei porque
[02:22.51] Minha grande companheira
[02:29.34] Quero a nossa vida inteira
[02:36.07] Cada parte do caminho
[02:40.96] Cada desafio
[02:43.90] Junto com você
[02:48.63] Saiba sempre que eu te amo
[02:53.14] É lindo, é tão gigante
[02:56.07] O que a gente tem
[03:01.88] Só nós dois, só nós dois
[03:10.41] Pra sempre eu quero estar
[03:15.93] Ao seu lado, amor
[03:22.48] Ao seu lado, amor
`,
    offset: 0,   // ajuste fino em segundos: 0.3 = letra aparece 0,3 s antes
  },

  // Mensagem final
  // Para criar parágrafos, deixe uma linha em branco entre eles.
  finale: {
    message: `Às vezes, existem sentimentos que são difíceis de explicar em palavras. Então, escolhi uma música para tentar fazer isso por mim.`,
    signature: '— Gabriel',
    revealButton: 'Ler a mensagem',
    replayButton: 'Ouvir de novo',
    backButton: 'Voltar à música',
  },

  // Ajustes finos (opcional)
  settings: {
    initialVolume: 0.9,     // 0 a 1
    audioReactive: true,    // efeitos acompanham o som (quando o navegador permite)
    finaleDelayMs: 900,     // pausa entre o fim da música e a mensagem
  },
};

/* =========================================================================
   A partir daqui é o funcionamento da página.
   ========================================================================= */

(() => {
  // ---------- utilidades ----------
  const $ = (sel) => document.querySelector(sel);
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const rand = (min, max) => min + Math.random() * (max - min);
  const fmt = (s) => {
    if (!Number.isFinite(s) || s < 0) return '--:--';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${String(sec).padStart(2, '0')}`;
  };

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduceMotion = motionQuery.matches;

  const IS_IOS =
    /iP(hone|od|ad)/.test(navigator.platform || navigator.userAgent) ||
    (navigator.userAgent.includes('Mac') && navigator.maxTouchPoints > 1);

  // ---------- elementos ----------
  const el = {
    body: document.body,
    screens: {
      intro: $('#screen-intro'),
      player: $('#screen-player'),
      finale: $('#screen-finale'),
    },
    introEyebrow: $('#introEyebrow'),
    introTitle: $('#introTitle'),
    introHint: $('#introHint'),
    openBtn: $('#openBtn'),
    openBtnLabel: $('#openBtnLabel'),
    bloom: $('.bloom'),

    audio: $('#audio'),
    cover: $('#cover'),
    coverImg: $('#coverImg'),
    coverGlow: $('#coverGlow'),
    trackTitle: $('#trackTitle'),
    trackArtist: $('#trackArtist'),
    visualizer: $('#visualizer'),
    seek: $('#seek'),
    timeCurrent: $('#timeCurrent'),
    timeTotal: $('#timeTotal'),
    playBtn: $('#playBtn'),
    backBtn: $('#backBtn'),
    fwdBtn: $('#fwdBtn'),
    volumeRow: $('#volumeRow'),
    volume: $('#volume'),
    muteBtn: $('#muteBtn'),
    notice: $('#audioNotice'),
    revealBtn: $('#revealBtn'),
    revealBtnLabel: $('#revealBtnLabel'),

    finale: $('#finale'),
    finalMessage: $('#finalMessage'),
    finalSignature: $('#finalSignature'),
    replayBtn: $('#replayBtn'),
    replayBtnLabel: $('#replayBtnLabel'),
    returnBtn: $('#returnBtn'),
    returnBtnLabel: $('#returnBtnLabel'),
    soundToggle: $('#soundToggle'),
    nebulaA: $('.nebula--a'),

    player: $('.player'),
    lyrics: $('#lyrics'),
    lyricsToggle: $('#lyricsToggle'),
    lyricsViewport: $('#lyricsViewport'),
    lyricsList: $('#lyricsList'),

    sync: {
      screen: $('#screen-sync'),
      prev: $('#syncPrev'),
      next: $('#syncNext'),
      count: $('#syncCount'),
      time: $('#syncTime'),
      notice: $('#syncNotice'),
      mark: $('#syncMark'),
      undo: $('#syncUndo'),
      restart: $('#syncRestart'),
      result: $('#syncResult'),
      output: $('#syncOutput'),
      copy: $('#syncCopy'),
      test: $('#syncTest'),
    },
  };
  el.screens.sync = el.sync.screen;

  const audio = el.audio;

  const state = {
    screen: 'intro',
    started: false,
    playing: false,
    audioFailed: false,
    energy: 0,
    volume: clamp(CONFIG.settings.initialVolume, 0, 1),
    muted: false,
    lastShownSecond: -1,
    finaleTimer: 0,
    doneTimer: 0,
  };

  /* =======================================================================
     TEXTOS (vindos da configuração)
     ======================================================================= */
  function applyTexts() {
    document.title = CONFIG.pageTitle;
    el.introEyebrow.textContent = CONFIG.intro.eyebrow;
    el.introHint.textContent = CONFIG.intro.hint;
    el.openBtnLabel.textContent = CONFIG.intro.button;
    el.trackTitle.textContent = CONFIG.song.title;
    el.trackArtist.textContent = CONFIG.song.artist;
    el.revealBtnLabel.textContent = CONFIG.finale.revealButton;
    el.replayBtnLabel.textContent = CONFIG.finale.replayButton;
    el.returnBtnLabel.textContent = CONFIG.finale.backButton;
    el.finalSignature.textContent = CONFIG.finale.signature;

    // Frase inicial: letra por letra, quebrando linha apenas entre palavras
    el.introTitle.textContent = '';
    el.introTitle.setAttribute('aria-label', CONFIG.intro.phrase);
    const words = CONFIG.intro.phrase.trim().split(/\s+/);
    let i = 0;
    words.forEach((word, wi) => {
      const w = document.createElement('span');
      w.className = 'word';
      w.setAttribute('aria-hidden', 'true');
      for (const ch of word) {
        const c = document.createElement('span');
        c.className = 'ch';
        c.textContent = ch;
        c.style.setProperty('--d', String(i * 45));
        w.appendChild(c);
        i++;
      }
      el.introTitle.appendChild(w);
      if (wi < words.length - 1) {
        el.introTitle.appendChild(document.createTextNode(' '));
        i++;
      }
    });
  }

  /* =======================================================================
     CÉU — estrelas, partículas e estrelas cadentes em um único <canvas>
     ======================================================================= */
  const Sky = (() => {
    const canvas = $('#starfield');
    const ctx = canvas.getContext('2d', { alpha: true });
    let W = 0, H = 0, dpr = 1;
    let stars = [], particles = [], shooting = [];
    let warp = 0;
    let mode = 'intro';
    let speedMul = 1, speedTarget = 1;
    let partAlpha = 1, partTarget = 1;
    let nextShoot = 0;
    let time = 0;

    const COLORS = ['#c9b6ff', '#f2b8d0', '#aac0ff', '#efe6ff'];
    const sprites = {};

    function makeSprite(color, size = 64) {
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const g = c.getContext('2d');
      const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      grd.addColorStop(0, color);
      grd.addColorStop(0.25, color + 'aa');
      grd.addColorStop(1, color + '00');
      g.fillStyle = grd;
      g.fillRect(0, 0, size, size);
      return c;
    }
    COLORS.forEach((c) => (sprites[c] = makeSprite(c)));
    const starGlow = makeSprite('#ffffff', 32);

    function resize() {
      const isSmall = Math.min(window.innerWidth, window.innerHeight) < 600;
      dpr = Math.min(window.devicePixelRatio || 1, isSmall ? 2 : 1.75);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      populate();
      if (reduceMotion) draw(0);
    }

    function populate() {
      const area = W * H;
      const starCount = clamp(Math.round(area / 5200), 90, 280);
      const partCount = clamp(Math.round(area / 36000), 12, 36);

      stars = Array.from({ length: starCount }, () => {
        const z = Math.pow(Math.random(), 1.6);
        return {
          x: Math.random() * W,
          y: Math.random() * H,
          z,
          r: 0.35 + z * 1.25 + (Math.random() < 0.05 ? 0.6 : 0),
          a: 0.35 + Math.random() * 0.6,
          tw: rand(0.4, 1.8),
          ph: Math.random() * Math.PI * 2,
          tint: Math.random() < 0.12 ? (Math.random() < 0.5 ? '#f6dcef' : '#dcd2ff') : '#ffffff',
        };
      });

      particles = Array.from({ length: partCount }, () => newParticle(true));
    }

    function newParticle(anywhere) {
      return {
        x: Math.random() * W,
        y: anywhere ? Math.random() * H : H + 30,
        s: rand(5, 22),
        vy: rand(4, 14),
        sway: rand(6, 22),
        sw: rand(0.15, 0.5),
        ph: Math.random() * Math.PI * 2,
        a: rand(0.15, 0.55),
        tw: rand(0.4, 1.2),
        c: COLORS[Math.floor(Math.random() * COLORS.length)],
      };
    }

    function spawnShootingStar() {
      const fromLeft = Math.random() < 0.5;
      const angle = fromLeft ? rand(0.25, 0.5) : Math.PI - rand(0.25, 0.5);
      shooting.push({
        x: fromLeft ? rand(-0.1, 0.5) * W : rand(0.5, 1.1) * W,
        y: rand(0.02, 0.4) * H,
        vx: Math.cos(angle) * rand(520, 760),
        vy: Math.sin(angle) * rand(520, 760),
        len: rand(90, 180),
        life: 0,
        max: rand(0.8, 1.2),
      });
    }

    function setMode(m) {
      mode = m;
      if (m === 'finale') { speedTarget = 0.25; partTarget = 0.22; }
      else if (m === 'playing') { speedTarget = 1.15; partTarget = 1; }
      else { speedTarget = 1; partTarget = 0.85; }
      if (m === 'playing' && !nextShoot) nextShoot = time + rand(3, 7);
      if (reduceMotion) { partAlpha = partTarget; draw(0); }
    }

    function pulseWarp() { if (!reduceMotion) warp = 1; }

    function draw(dt, energy = 0) {
      time += dt;
      speedMul += (speedTarget - speedMul) * Math.min(1, dt * 0.8);
      partAlpha += (partTarget - partAlpha) * Math.min(1, dt * 0.6);
      warp *= Math.pow(0.12, dt);

      ctx.clearRect(0, 0, W, H);

      // --- estrelas ---
      const drift = (6 + warp * 160) * speedMul;
      const twAmp = 0.42 + energy * 0.25;
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        if (!reduceMotion) {
          s.x -= drift * (0.25 + s.z) * dt * 0.55;
          s.y += drift * (0.25 + s.z) * dt * 0.22;
          if (s.x < -4) s.x += W + 8;
          if (s.y > H + 4) s.y -= H + 8;
        }
        const tw = reduceMotion ? 1 : 1 - twAmp + twAmp * (0.5 + 0.5 * Math.sin(time * s.tw + s.ph));
        const alpha = clamp(s.a * tw, 0, 1);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.tint;
        if (s.r < 1.05) {
          ctx.fillRect(s.x, s.y, s.r * 1.6, s.r * 1.6);
        } else {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = alpha * (0.35 + energy * 0.3);
          const g = s.r * 7;
          ctx.drawImage(starGlow, s.x - g / 2, s.y - g / 2, g, g);
        }
      }

      // --- partículas luminosas ---
      const pBoost = 1 + energy * 0.9;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!reduceMotion) {
          p.y -= p.vy * dt * speedMul * (1 + warp * 4);
          if (p.y < -40) particles[i] = newParticle(false);
        }
        const x = p.x + (reduceMotion ? 0 : Math.sin(time * p.sw + p.ph) * p.sway);
        const flick = reduceMotion ? 1 : 0.65 + 0.35 * Math.sin(time * p.tw + p.ph);
        const size = p.s * (1 + energy * 0.35);
        ctx.globalAlpha = clamp(p.a * flick * partAlpha * pBoost, 0, 1);
        ctx.drawImage(sprites[p.c], x - size / 2, p.y - size / 2, size, size);
      }

      // --- estrelas cadentes (só durante a música) ---
      if (!reduceMotion && mode === 'playing' && nextShoot && time > nextShoot) {
        spawnShootingStar();
        nextShoot = time + rand(9, 18);
      }
      for (let i = shooting.length - 1; i >= 0; i--) {
        const s = shooting[i];
        s.life += dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const k = s.life / s.max;
        if (k >= 1) { shooting.splice(i, 1); continue; }
        const fade = Math.sin(Math.PI * k);
        const sp = Math.hypot(s.vx, s.vy);
        const tx = s.x - (s.vx / sp) * s.len;
        const ty = s.y - (s.vy / sp) * s.len;
        const grd = ctx.createLinearGradient(s.x, s.y, tx, ty);
        grd.addColorStop(0, 'rgba(255,255,255,0.95)');
        grd.addColorStop(0.3, 'rgba(226,210,255,0.45)');
        grd.addColorStop(1, 'rgba(226,210,255,0)');
        ctx.globalAlpha = fade;
        ctx.strokeStyle = grd;
        ctx.lineWidth = 1.3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
    }

    return { resize, draw, setMode, pulseWarp };
  })();

  /* =======================================================================
     ÁUDIO — Web Audio API (quando possível) para efeitos reativos
     ======================================================================= */
  const FX = {
    ctx: null,
    analyser: null,
    gain: null,
    freq: null,
    active: false,

    // Só usamos Web Audio quando é seguro:
    //  • página servida por http(s) (no file:// o navegador bloqueia os dados)
    //  • arquivo de áudio do mesmo domínio
    //  • fora do iOS (lá, o Web Audio respeita a chave de silencioso do
    //    iPhone e a música poderia ficar muda)
    canUse() {
      if (!CONFIG.settings.audioReactive) return false;
      if (!/^https?:$/.test(location.protocol)) return false;
      if (IS_IOS) return false;
      if (!(window.AudioContext || window.webkitAudioContext)) return false;
      try {
        return new URL(CONFIG.song.file, location.href).origin === location.origin;
      } catch { return false; }
    },

    // Precisa ser chamado dentro de um toque/clique do usuário
    init() {
      if (this.ctx || !this.canUse()) return;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
        const src = this.ctx.createMediaElementSource(audio);
        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 256;
        this.analyser.smoothingTimeConstant = 0.78;
        this.gain = this.ctx.createGain();
        src.connect(this.analyser);
        this.analyser.connect(this.gain);
        this.gain.connect(this.ctx.destination);
        this.freq = new Uint8Array(this.analyser.frequencyBinCount);
        this.active = true;
      } catch (err) {
        console.warn('[presente] Web Audio indisponível, usando animações independentes.', err);
        this.active = false;
      }
    },

    resume() {
      if (this.ctx && this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
    },
  };

  /* =======================================================================
     VISUALIZADOR (barras finas no player)
     ======================================================================= */
  const Viz = (() => {
    const canvas = el.visualizer;
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, dpr = 1, bars = 0;
    let values = [];

    function resize() {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = rect.width; H = rect.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bars = Math.max(12, Math.floor(W / 7));
      if (bars % 2) bars--;
      values = new Array(bars).fill(0.04);
    }

    function draw(t, energy, playing) {
      if (!bars) return;
      const half = bars / 2;
      const freq = FX.active && playing ? FX.freq : null;

      for (let i = 0; i < bars; i++) {
        const d = Math.abs(i - (half - 0.5)) / half; // 0 no centro, 1 nas pontas
        let target;
        if (!playing || reduceMotion) {
          target = 0.04;
        } else if (freq) {
          const bin = Math.floor(2 + Math.pow(d, 1.25) * 64);
          target = Math.pow(freq[bin] / 255, 1.35) * (1 - d * 0.25);
        } else {
          const n =
            Math.sin(t * 2.1 + i * 0.55) * 0.5 +
            Math.sin(t * 3.7 - i * 0.9) * 0.3 +
            Math.sin(t * 0.9 + i * 0.21) * 0.2;
          target = (0.18 + 0.5 * (0.5 + 0.5 * n)) * (0.55 + energy * 0.7) * (1 - d * 0.45);
        }
        values[i] += (clamp(target, 0.04, 1) - values[i]) * (target > values[i] ? 0.45 : 0.12);
      }

      ctx.clearRect(0, 0, W, H);
      const gap = W / bars;
      const bw = Math.max(1.5, gap * 0.38);
      const grd = ctx.createLinearGradient(0, 0, W, 0);
      grd.addColorStop(0, 'rgba(201,182,255,0.15)');
      grd.addColorStop(0.5, 'rgba(242,190,220,0.9)');
      grd.addColorStop(1, 'rgba(201,182,255,0.15)');
      ctx.fillStyle = grd;
      for (let i = 0; i < bars; i++) {
        const h = Math.max(2, values[i] * H);
        const x = i * gap + (gap - bw) / 2;
        const y = (H - h) / 2;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x, y, bw, h, bw / 2);
        else ctx.rect(x, y, bw, h);
        ctx.fill();
      }
    }

    return { resize, draw };
  })();

  /* =======================================================================
     SLIDER acessível (toque, mouse e teclado)
     ======================================================================= */
  function makeSlider(node, { onInput, onCommit, keyStep = 0.05 }) {
    let value = 0;
    let dragging = false;

    const set = (v) => {
      value = clamp(v, 0, 1);
      node.style.setProperty('--v', value.toFixed(4));
      node.setAttribute('aria-valuenow', String(Math.round(value * 100)));
    };
    const fromEvent = (e) => {
      const r = node.getBoundingClientRect();
      return clamp((e.clientX - r.left) / r.width, 0, 1);
    };
    const disabled = () => node.getAttribute('aria-disabled') === 'true';

    node.addEventListener('pointerdown', (e) => {
      if (disabled() || (e.pointerType === 'mouse' && e.button !== 0)) return;
      dragging = true;
      try { node.setPointerCapture(e.pointerId); } catch {}
      node.classList.add('is-dragging');
      set(fromEvent(e));
      onInput && onInput(value);
      e.preventDefault();
    });
    node.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      set(fromEvent(e));
      onInput && onInput(value);
    });
    const end = () => {
      if (!dragging) return;
      dragging = false;
      node.classList.remove('is-dragging');
      onCommit && onCommit(value);
    };
    node.addEventListener('pointerup', end);
    node.addEventListener('pointercancel', end);
    node.addEventListener('lostpointercapture', end);

    node.addEventListener('keydown', (e) => {
      if (disabled()) return;
      let v = value;
      switch (e.key) {
        case 'ArrowRight': case 'ArrowUp': v += keyStep; break;
        case 'ArrowLeft': case 'ArrowDown': v -= keyStep; break;
        case 'PageUp': v += keyStep * 3; break;
        case 'PageDown': v -= keyStep * 3; break;
        case 'Home': v = 0; break;
        case 'End': v = 1; break;
        default: return;
      }
      e.preventDefault();
      set(v);
      onInput && onInput(value);
      onCommit && onCommit(value);
    });

    return {
      set: (v) => { if (!dragging) set(v); },
      get dragging() { return dragging; },
      text: (t) => node.setAttribute('aria-valuetext', t),
    };
  }

  /* =======================================================================
     PLAYER
     ======================================================================= */
  const duration = () => (Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0);

  const seekSlider = makeSlider(el.seek, {
    keyStep: 0.02,
    onInput: (v) => {
      const d = duration();
      if (d) el.timeCurrent.textContent = fmt(v * d);
    },
    onCommit: (v) => {
      const d = duration();
      if (d) {
        audio.currentTime = clamp(v * d, 0, d - 0.05);
        state.lastShownSecond = -1;
      }
    },
  });

  // Volume: o iOS não permite controlar volume por código (só pelos botões
  // do aparelho). Nesse caso o controle fica oculto.
  const nativeVolumeWorks = (() => {
    try {
      const a = document.createElement('audio');
      a.volume = 0.5;
      return Math.abs(a.volume - 0.5) < 0.01 && !IS_IOS;
    } catch { return false; }
  })();

  const volumeSlider = makeSlider(el.volume, {
    keyStep: 0.1,
    onInput: (v) => {
      state.volume = v;
      state.muted = v === 0;
      applyVolume();
    },
  });

  function applyVolume() {
    const v = state.muted ? 0 : state.volume;
    if (FX.active && FX.gain) {
      FX.gain.gain.value = v;
      audio.volume = 1;
    } else {
      audio.volume = v;
    }
    volumeSlider.set(v);
    volumeSlider.text(`${Math.round(v * 100)}%`);
    el.volumeRow.dataset.level = v === 0 ? 'mute' : v < 0.5 ? 'low' : 'high';
    el.muteBtn.setAttribute('aria-label', v === 0 ? 'Ativar som' : 'Silenciar');
  }

  function setLoading(on) {
    el.playBtn.classList.toggle('is-loading', !!on);
  }

  function showNotice(html) {
    el.notice.innerHTML = html;
    el.notice.hidden = false;
  }

  function nudgeNotice() {
    el.notice.classList.remove('is-nudge');
    void el.notice.offsetWidth;
    el.notice.classList.add('is-nudge');
  }

  function markAudioMissing() {
    state.audioFailed = true;
    setLoading(false);
    const file = String(CONFIG.song.file).replace(/[<>&"]/g, '');
    showNotice(
      `Música ainda não adicionada.<br>Coloque seu arquivo em <code>${file}</code> ` +
      `ou ajuste o caminho no <code>CONFIG</code> do <code>script.js</code>.`
    );
    el.seek.setAttribute('aria-disabled', 'true');
    el.backBtn.disabled = true;
    el.fwdBtn.disabled = true;
    el.timeTotal.textContent = '--:--';
    console.warn(`[presente] Não foi possível carregar o áudio "${CONFIG.song.file}".`);
  }

  function play() {
    if (state.audioFailed) { nudgeNotice(); return; }
    FX.init();
    FX.resume();
    applyVolume();
    const p = audio.play();
    if (p && p.catch) {
      p.catch((err) => {
        setLoading(false);
        if (err && err.name === 'NotAllowedError') return; // usuário toca de novo
        console.warn('[presente] Falha ao tocar:', err);
      });
    }
  }

  function togglePlay() {
    if (audio.paused) play();
    else audio.pause();
  }

  function skip(sec) {
    const d = duration();
    if (!d) return;
    audio.currentTime = clamp(audio.currentTime + sec, 0, d - 0.05);
    state.lastShownSecond = -1;
  }

  function setupAudio() {
    audio.preload = 'metadata';
    if (!CONFIG.song.file) {
      markAudioMissing();
    } else {
      audio.src = CONFIG.song.file;
    }

    audio.addEventListener('play', () => {
      state.playing = true;
      el.body.classList.add('is-playing');
      el.playBtn.setAttribute('aria-label', 'Pausar');
      el.soundToggle.setAttribute('aria-label', 'Pausar música');
      if (state.screen !== 'finale') Sky.setMode('playing');
      if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'playing';
    });
    audio.addEventListener('pause', () => {
      state.playing = false;
      el.body.classList.remove('is-playing');
      el.playBtn.setAttribute('aria-label', 'Tocar');
      el.soundToggle.setAttribute('aria-label', 'Tocar música');
      setLoading(false);
      if (state.screen !== 'finale') Sky.setMode('idle');
      if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'paused';
    });
    audio.addEventListener('waiting', () => { if (!audio.paused) setLoading(true); });
    audio.addEventListener('playing', () => setLoading(false));
    audio.addEventListener('canplay', () => setLoading(false));
    audio.addEventListener('loadedmetadata', () => {
      el.timeTotal.textContent = fmt(duration());
    });
    audio.addEventListener('durationchange', () => {
      el.timeTotal.textContent = fmt(duration());
    });
    audio.addEventListener('ended', () => {
      seekSlider.set(1);
      if (state.screen === 'player') {
        clearTimeout(state.finaleTimer);
        state.finaleTimer = setTimeout(showFinale, CONFIG.settings.finaleDelayMs);
      }
    });
    audio.addEventListener('error', () => {
      if (audio.error) markAudioMissing();
    });
  }

  function setupMediaSession(coverOk) {
    if (!('mediaSession' in navigator) || typeof window.MediaMetadata !== 'function') return;
    try {
      const meta = { title: CONFIG.song.title, artist: CONFIG.song.artist };
      if (coverOk) {
        meta.artwork = [{ src: new URL(CONFIG.song.cover, location.href).href, sizes: '512x512' }];
      }
      navigator.mediaSession.metadata = new MediaMetadata(meta);
      const ms = navigator.mediaSession;
      const safe = (action, fn) => { try { ms.setActionHandler(action, fn); } catch {} };
      safe('play', play);
      safe('pause', () => audio.pause());
      safe('seekbackward', () => skip(-10));
      safe('seekforward', () => skip(10));
      safe('seekto', (d) => { if (d && Number.isFinite(d.seekTime)) audio.currentTime = d.seekTime; });
    } catch {}
  }

  function setupCover() {
    const src = CONFIG.song.cover;
    if (!src) { setupMediaSession(false); return; }
    el.coverImg.alt = `Capa de ${CONFIG.song.title}`;
    el.coverImg.addEventListener('load', () => {
      el.cover.classList.add('has-image');
      setupMediaSession(true);
    }, { once: true });
    el.coverImg.addEventListener('error', () => {
      el.coverImg.removeAttribute('src');
      el.coverImg.alt = '';
      setupMediaSession(false);
      console.info(`[presente] Capa "${src}" não encontrada — usando a capa ilustrada.`);
    }, { once: true });
    el.coverImg.src = src;
  }

  /* =======================================================================
     LETRA SINCRONIZADA
     ======================================================================= */
  const TAG_RE = /\[(\d{1,3}):(\d{1,2}(?:[.:]\d{1,3})?)\]/g;

  // Lê o formato LRC. Aceita várias marcações na mesma linha e [offset:ms].
  function parseLRC(text) {
    const out = [];
    let offset = 0;
    String(text || '').split(/\r?\n/).forEach((raw) => {
      const line = raw.trim();
      if (!line) return;
      const off = line.match(/^\[offset:\s*([+-]?\d+)\s*\]$/i);
      if (off) { offset = parseInt(off[1], 10) / 1000; return; }
      const stamps = [...line.matchAll(TAG_RE)];
      if (!stamps.length) return;
      const words = line.replace(/\[[^\]]*\]/g, '').trim();
      stamps.forEach((m) => {
        const t = parseInt(m[1], 10) * 60 + parseFloat(m[2].replace(':', '.'));
        out.push({ t, text: words });
      });
    });
    return out
      .map((l) => ({ t: Math.max(0, l.t - offset), text: l.text }))
      .sort((a, b) => a.t - b.t);
  }

  // Linhas da letra sem os tempos (para a ferramenta de sincronização)
  function plainLines(text) {
    return String(text || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !/^\[[a-z]+:.*\]$/i.test(l))   // ignora [ar:...], [ti:...]
      .map((l) => l.replace(/\[[^\]]*\]/g, '').trim())
      .filter(Boolean);
  }

  const fmtLRC = (t) => {
    const m = Math.floor(t / 60);
    const s = t - m * 60;
    return `[${String(m).padStart(2, '0')}:${s.toFixed(2).padStart(5, '0')}]`;
  };

  const Lyrics = (() => {
    let lines = [];
    let idx = -2;
    let open = false;

    function load(text) {
      lines = parseLRC(text);
      idx = -2;
      el.lyricsList.textContent = '';
      el.lyricsList.style.transform = '';
      if (!lines.length) {
        el.lyrics.hidden = true;
        el.player.classList.remove('has-lyrics');
        setOpen(false);
        if (String(text || '').trim()) {
          console.info('[presente] A letra não tem tempos. Abra o site com ?sincronizar para marcá-los.');
        }
        return;
      }
      lines.forEach((l, i) => {
        const p = document.createElement('p');
        p.className = 'lyric' + (l.text ? '' : ' is-gap');
        p.textContent = l.text || '• • •';
        p.dataset.i = String(i);
        el.lyricsList.appendChild(p);
      });
      el.lyrics.hidden = false;
      el.player.classList.add('has-lyrics');
      requestAnimationFrame(() => update(audio.currentTime || 0, true));
    }

    // Índice da linha atual (busca binária)
    function indexAt(t) {
      let lo = 0, hi = lines.length - 1, ans = -1;
      while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        if (lines[mid].t <= t) { ans = mid; lo = mid + 1; } else hi = mid - 1;
      }
      return ans;
    }

    function center() {
      const nodes = el.lyricsList.children;
      const target = nodes[Math.max(0, idx)];
      if (!target) return;
      const vh = el.lyricsViewport.clientHeight;
      const y = target.offsetTop + target.offsetHeight / 2 - vh / 2;
      el.lyricsList.style.transform = `translate3d(0, ${(-y).toFixed(1)}px, 0)`;
    }

    function update(t, force) {
      if (!lines.length) return;
      const i = indexAt(t + (Number(CONFIG.lyrics.offset) || 0));
      if (i === idx && !force) return;
      const nodes = el.lyricsList.children;
      for (let k = 0; k < nodes.length; k++) {
        nodes[k].classList.toggle('is-current', k === i);
        nodes[k].classList.toggle('is-past', k < i);
      }
      idx = i;
      center();
    }

    function setOpen(v) {
      open = !!v;
      el.player.classList.toggle('is-lyrics-open', open);
      el.lyricsToggle.setAttribute('aria-expanded', String(open));
      el.lyricsToggle.setAttribute('aria-label', open ? 'Recolher letra' : 'Expandir letra');
      // recentraliza enquanto o espaço muda de tamanho
      [0, 200, 420, 700].forEach((ms) => setTimeout(center, ms));
    }

    el.lyricsToggle.addEventListener('click', () => setOpen(!open));
    el.lyricsViewport.addEventListener('click', (e) => {
      if (!open) { setOpen(true); return; }
      const line = e.target.closest('.lyric');
      if (!line || state.audioFailed) return;
      const l = lines[Number(line.dataset.i)];
      if (!l) return;
      audio.currentTime = Math.max(0, l.t - (Number(CONFIG.lyrics.offset) || 0) + 0.02);
      state.lastShownSecond = -1;
      update(l.t, true);
      if (audio.paused) play();
    });

    return {
      load,
      update,
      center,
      get active() { return lines.length > 0; },
    };
  })();

  /* =======================================================================
     FERRAMENTA DE SINCRONIZAÇÃO  (site.com/?sincronizar)
     ======================================================================= */
  const Sync = (() => {
    const s = el.sync;
    const REACTION = 0.2; // compensa o tempo de reação do toque (segundos)
    let lines = [];
    let stamps = [];
    let running = false;

    const enabled = () => {
      const q = new URLSearchParams(location.search);
      return q.has('sincronizar') || location.hash === '#sincronizar';
    };

    function render() {
      const i = stamps.length;
      s.prev.textContent = i > 0 ? lines[i - 1] : ' ';
      s.next.textContent = i < lines.length ? lines[i] : 'Pronto! ✦';
      s.count.textContent = `${i} / ${lines.length}`;
      s.undo.disabled = i === 0;
      s.restart.disabled = !running && i === 0;
      if (running) s.mark.textContent = i < lines.length ? 'Marcar' : 'Concluído';
      s.mark.disabled = running && i >= lines.length;
      if (i >= lines.length && lines.length) finish();
    }

    function output() {
      return stamps.map((t, i) => `${fmtLRC(t)} ${lines[i]}`).join('\n');
    }

    function finish() {
      s.output.value = output();
      s.result.hidden = false;
    }

    function start() {
      if (state.audioFailed) {
        s.notice.innerHTML = el.notice.innerHTML;
        s.notice.hidden = false;
        return;
      }
      running = true;
      stamps = [];
      s.result.hidden = true;
      audio.currentTime = 0;
      play();
      render();
    }

    function mark() {
      if (!running) { start(); return; }
      if (stamps.length >= lines.length) return;
      if (audio.paused) play();
      stamps.push(Math.max(0, audio.currentTime - REACTION));
      render();
    }

    function undo() {
      if (!stamps.length) return;
      stamps.pop();
      s.result.hidden = true;
      const back = stamps.length ? stamps[stamps.length - 1] : 0;
      audio.currentTime = Math.max(0, back - 0.5);
      if (audio.paused) play();
      render();
    }

    function restart() {
      running = false;
      stamps = [];
      audio.pause();
      audio.currentTime = 0;
      s.mark.textContent = 'Começar';
      s.result.hidden = true;
      render();
    }

    async function copy() {
      const text = s.output.value;
      let ok = false;
      try { await navigator.clipboard.writeText(text); ok = true; } catch {}
      if (!ok) {
        s.output.focus();
        s.output.select();
        try { ok = document.execCommand('copy'); } catch {}
      }
      s.copy.textContent = ok ? 'Copiado ✓' : 'Selecione e copie';
      setTimeout(() => (s.copy.textContent = 'Copiar'), 2200);
    }

    function test() {
      CONFIG.lyrics.text = output();
      Lyrics.load(CONFIG.lyrics.text);
      el.body.classList.remove('is-sync');
      state.started = true;
      audio.currentTime = 0;
      play();
      go('player');
    }

    function tick() {
      const t = fmt(audio.currentTime || 0);
      if (s.time.textContent !== t) s.time.textContent = t;
    }

    function init() {
      if (!enabled()) return false;
      lines = plainLines(CONFIG.lyrics.text);
      document.title = 'Sincronizar a letra';
      el.body.classList.add('is-sync');
      go('sync');
      if (!lines.length) {
        s.notice.innerHTML = 'Cole a letra em <code>lyrics.text</code> no <code>script.js</code> (uma linha por verso) e recarregue esta página.';
        s.notice.hidden = false;
        s.mark.disabled = true;
      }
      s.mark.addEventListener('click', mark);
      s.undo.addEventListener('click', undo);
      s.restart.addEventListener('click', restart);
      s.copy.addEventListener('click', copy);
      s.test.addEventListener('click', test);
      document.addEventListener('keydown', (e) => {
        if (state.screen !== 'sync') return;
        if (e.target && e.target.tagName === 'TEXTAREA') return;
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          if (!s.mark.disabled) mark();
        } else if (e.code === 'Backspace') {
          e.preventDefault();
          undo();
        }
      });
      render();
      return true;
    }

    return { init, tick };
  })();

  /* =======================================================================
     NAVEGAÇÃO ENTRE TELAS
     ======================================================================= */
  function go(name) {
    const next = el.screens[name];
    const prev = el.screens[state.screen];
    if (!next || prev === next) return;

    prev.classList.remove('is-active');
    prev.inert = true;
    prev.setAttribute('aria-hidden', 'true');

    next.inert = false;
    next.removeAttribute('aria-hidden');
    void next.offsetWidth; // reinicia as animações de entrada
    next.classList.add('is-active');
    next.scrollTop = 0;

    state.screen = name;
    el.body.dataset.screen = name;
    if (name === 'player') {
      requestAnimationFrame(() => {
        Viz.resize();
        Lyrics.update(audio.currentTime || 0, true);
      });
    }
  }

  function openSurprise() {
    if (state.started) return;
    state.started = true;
    el.openBtn.disabled = true;

    // 1) Libera o áudio dentro do toque (exigência dos navegadores mobile)
    if (!state.audioFailed) play();

    // 2) Transição visual
    const r = el.openBtn.getBoundingClientRect();
    el.bloom.style.setProperty('--bx', `${r.left + r.width / 2}px`);
    el.bloom.style.setProperty('--by', `${r.top + r.height / 2}px`);
    el.bloom.classList.add('is-on');
    Sky.pulseWarp();
    el.screens.intro.classList.add('is-leaving');

    setTimeout(() => {
      go('player');
      if (!state.playing) Sky.setMode('idle');
    }, reduceMotion ? 120 : 700);
    setTimeout(() => el.bloom.classList.remove('is-on'), 2200);
  }

  /* =======================================================================
     MENSAGEM FINAL
     ======================================================================= */
  function buildMessage() {
    const box = el.finalMessage;
    box.textContent = '';

    const paragraphs = String(CONFIG.finale.message)
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    const totalWords = paragraphs.join(' ').split(/\s+/).length || 1;
    const step = reduceMotion ? 0 : clamp(9000 / totalWords, 38, 115);

    let i = 0;
    paragraphs.forEach((para) => {
      const p = document.createElement('p');
      para.split('\n').forEach((line, li, lines) => {
        const words = line.trim().split(/\s+/).filter(Boolean);
        words.forEach((word, wi) => {
          const w = document.createElement('span');
          w.className = 'w';
          w.textContent = word;
          w.style.setProperty('--d', String(Math.round(i * step)));
          p.appendChild(w);
          if (wi < words.length - 1) p.appendChild(document.createTextNode(' '));
          i++;
        });
        if (li < lines.length - 1) p.appendChild(document.createElement('br'));
        else p.appendChild(document.createTextNode(' '));
      });
      box.appendChild(p);
    });

    const wordsEnd = 1900 + i * step + 1400;
    const sigDelay = reduceMotion ? 300 : wordsEnd + 200;
    const actDelay = reduceMotion ? 500 : sigDelay + (CONFIG.finale.signature ? 1100 : 0);
    el.finale.style.setProperty('--sig-delay', `${sigDelay}ms`);
    el.finale.style.setProperty('--act-delay', `${actDelay}ms`);
    el.finalSignature.hidden = !CONFIG.finale.signature;
    return actDelay;
  }

  function showFinale() {
    if (state.screen === 'finale') return;
    clearTimeout(state.finaleTimer);
    clearTimeout(state.doneTimer);

    const actDelay = buildMessage();
    el.finale.classList.remove('is-revealing', 'is-done');
    el.soundToggle.hidden = state.audioFailed;

    el.body.classList.add('is-finale');
    Sky.setMode('finale');
    go('finale');

    requestAnimationFrame(() => {
      el.finale.classList.add('is-revealing');
      el.finalMessage.focus({ preventScroll: true });
    });
    state.doneTimer = setTimeout(() => el.finale.classList.add('is-done'), actDelay + 400);
  }

  function leaveFinale() {
    clearTimeout(state.doneTimer);
    el.body.classList.remove('is-finale');
    Sky.setMode(state.playing ? 'playing' : 'idle');
    go('player');
  }

  /* =======================================================================
     LOOP DE ANIMAÇÃO (um único requestAnimationFrame)
     ======================================================================= */
  let rafId = 0;
  let last = 0;
  let clock = 0;

  function readEnergy(dt) {
    let target = 0;
    if (state.playing) {
      if (FX.active && FX.analyser) {
        FX.analyser.getByteFrequencyData(FX.freq);
        let bass = 0, mid = 0;
        for (let i = 1; i <= 8; i++) bass += FX.freq[i];
        for (let i = 9; i <= 48; i++) mid += FX.freq[i];
        bass /= 8 * 255;
        mid /= 40 * 255;
        target = clamp(Math.pow(bass, 1.6) * 1.1 + mid * 0.45, 0, 1);
      } else if (!reduceMotion) {
        // "respiração" independente quando não há dados de áudio
        target =
          0.42 +
          0.22 * Math.sin(clock * 1.9) * Math.sin(clock * 0.63) +
          0.12 * Math.sin(clock * 4.1 + 1.3);
      }
    }
    const k = target > state.energy ? 0.35 : 0.06;
    state.energy += (target - state.energy) * Math.min(1, k * dt * 60);
    return state.energy;
  }

  function frame(now) {
    rafId = requestAnimationFrame(frame);
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
    last = now;
    clock += dt;

    const energy = readEnergy(dt);

    if (!reduceMotion) Sky.draw(dt, energy);

    if (state.screen === 'player') {
      // brilho da capa e da nebulosa acompanhando a música
      const e = reduceMotion ? 0 : energy;
      el.coverGlow.style.transform = `scale(${(1 + e * 0.16).toFixed(3)})`;
      el.coverGlow.style.opacity = (0.5 + e * 0.5).toFixed(3);
      Viz.draw(clock, energy, state.playing);
      if (Lyrics.active) Lyrics.update(audio.currentTime || 0);

      // progresso suave
      const d = duration();
      if (d && !seekSlider.dragging) {
        seekSlider.set(audio.currentTime / d);
        const sec = Math.floor(audio.currentTime);
        if (sec !== state.lastShownSecond) {
          state.lastShownSecond = sec;
          el.timeCurrent.textContent = fmt(audio.currentTime);
          seekSlider.text(`${fmt(audio.currentTime)} de ${fmt(d)}`);
        }
      }
    }

    if (state.screen === 'sync') Sync.tick();

    if (!reduceMotion && state.screen !== 'finale') {
      el.nebulaA.style.opacity = (0.85 + energy * 0.35).toFixed(3);
    }
  }

  function startLoop() {
    if (rafId) return;
    last = 0;
    rafId = requestAnimationFrame(frame);
  }
  function stopLoop() {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }

  /* =======================================================================
     EVENTOS
     ======================================================================= */
  function bindEvents() {
    el.openBtn.addEventListener('click', openSurprise);
    el.playBtn.addEventListener('click', togglePlay);
    el.backBtn.addEventListener('click', () => skip(-10));
    el.fwdBtn.addEventListener('click', () => skip(10));

    el.muteBtn.addEventListener('click', () => {
      if (state.muted || state.volume === 0) {
        state.muted = false;
        if (state.volume === 0) state.volume = 0.6;
      } else {
        state.muted = true;
      }
      applyVolume();
    });

    el.revealBtn.addEventListener('click', showFinale);
    el.returnBtn.addEventListener('click', leaveFinale);
    el.replayBtn.addEventListener('click', () => {
      if (!state.audioFailed) {
        audio.currentTime = 0;
        play();
      }
      leaveFinale();
    });
    el.soundToggle.addEventListener('click', togglePlay);

    // Atalho no computador: barra de espaço toca/pausa
    document.addEventListener('keydown', (e) => {
      if (e.code !== 'Space' || state.screen === 'intro' || state.screen === 'sync') return;
      const t = e.target;
      if (t && (t.tagName === 'BUTTON' || t.getAttribute('role') === 'slider')) return;
      e.preventDefault();
      togglePlay();
    });

    let resizeTimer = 0;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { Sky.resize(); Viz.resize(); Lyrics.center(); }, 150);
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopLoop();
      else { startLoop(); FX.resume(); }
    });

    const onMotionChange = (e) => {
      reduceMotion = e.matches;
      Sky.resize();
    };
    if (motionQuery.addEventListener) motionQuery.addEventListener('change', onMotionChange);
    else if (motionQuery.addListener) motionQuery.addListener(onMotionChange);
  }

  /* =======================================================================
     INÍCIO
     ======================================================================= */
  function init() {
    applyTexts();
    setupCover();
    setupAudio();
    Lyrics.load(CONFIG.lyrics.text);

    if (!nativeVolumeWorks && !FX.canUse()) el.volumeRow.hidden = true;
    applyVolume();

    bindEvents();
    Sky.resize();
    Sky.setMode('intro');
    Sync.init();
    startLoop();

    if (location.protocol === 'file:') {
      console.info('[presente] Aberto como arquivo local: os efeitos seguem um ritmo próprio. ' +
        'Publicado (ou com um servidor local), eles acompanham a música.');
    }

    // Começa as animações de entrada quando as fontes estiverem prontas
    const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    Promise.race([fontsReady, new Promise((r) => setTimeout(r, 1200))]).then(() => {
      requestAnimationFrame(() => el.body.classList.add('is-ready'));
    });
  }

  init();
})();
