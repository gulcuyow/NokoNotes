/* ==========================================================================
   NokoNotes — Organik Açılış Animasyonu & Web Audio Ses Motoru
   Tek sorumluluk: Açılış sahnesi şablonu, zaman çizelgesi senkronizasyonu ve
   kağıt / geyik / mühür ses sentezi (sıfır dış dosya).
   ========================================================================== */

let aktifSplashSesCtx = null;
let aktifSplashZamanlayicilar = [];

const SPLASH_TEMPLATE_HTML = `
  <div class="splash-card">
    <div class="splash-stamp">
      <svg class="splash-deer-svg" viewBox="0 0 120 112" fill="currentColor" aria-hidden="true">
        <path d="M51 11 C40 16 25 40 23 68 C22 88 33 102 46 102 C54 102 58 94 56 80 C54 64 51 50 53 31 C54 20 55 9 51 11 Z" />
        <path d="M69 11 C80 16 95 40 97 68 C98 88 87 102 74 102 C66 102 62 94 64 80 C66 64 69 50 67 31 C66 20 65 9 69 11 Z" />
      </svg>
      <div class="splash-wordmark" aria-label="NokoNotes">
        <span class="splash-word splash-word-noko">Noko</span><span class="splash-word splash-word-notes">Notes</span>
      </div>
    </div>
  </div>
  <div class="splash-studio-byline">
    <img
      src="${typeof CERVOCRAFT_ASSETS !== "undefined" ? CERVOCRAFT_ASSETS.monogramInkGold : "assets/brand/cervocraft-monogram-ink-gold.webp"}"
      alt=""
      aria-hidden="true"
      class="splash-studio-monogram"
      width="24"
      height="24"
      decoding="sync"
    />
    <span>${typeof CERVOCRAFT_BRAND !== "undefined" ? CERVOCRAFT_BRAND.byline : "by CervoCraft"}</span>
  </div>
`;

function acilisZamanlayicilariniTemizle() {
  aktifSplashZamanlayicilar.forEach((id) => clearTimeout(id));
  aktifSplashZamanlayicilar = [];
}

function acilisSesleriniDurdur() {
  if (aktifSplashSesCtx) {
    try { aktifSplashSesCtx.close(); } catch (_) {}
    aktifSplashSesCtx = null;
  }
}

function acilisSesMotoruHazirla(sesAcik) {
  const izinli =
    typeof sesAcik === "boolean"
      ? sesAcik
      : (typeof state === "undefined" ? true : state.data?.settings?.splashSound !== false);
  if (!izinli) {
    return Promise.resolve(null);
  }
  const AudioCtx =
    typeof window !== "undefined" && (window.AudioContext || window.webkitAudioContext);
  if (!AudioCtx) return Promise.resolve(null);

  acilisSesleriniDurdur();
  let ctx;
  try {
    ctx = new AudioCtx();
    aktifSplashSesCtx = ctx;
  } catch (_) {
    return Promise.resolve(null);
  }

  const createNoiseBuffer = (durationSec) => {
    const sampleRate = ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.08 * white) / 1.08;
      data[i] = last * 3.2;
    }
    return buffer;
  };

  const motor = {
    paper() {
      if (!ctx || ctx.state !== "running") return;
      const startAt = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = createNoiseBuffer(0.4);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(950, startAt);
      bp.frequency.exponentialRampToValueAtTime(2200, startAt + 0.16);
      bp.frequency.exponentialRampToValueAtTime(1100, startAt + 0.36);
      bp.Q.value = 1.1;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.linearRampToValueAtTime(0.16, startAt + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, startAt + 0.38);
      src.connect(bp);
      bp.connect(gain);
      gain.connect(ctx.destination);
      src.start(startAt);
      src.stop(startAt + 0.4);
    },
    deer() {
      if (!ctx || ctx.state !== "running") return;
      const startAt = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(142, startAt);
      osc.frequency.exponentialRampToValueAtTime(52, startAt + 0.14);
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.linearRampToValueAtTime(0.28, startAt + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, startAt + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startAt);
      osc.stop(startAt + 0.2);

      const nSrc = ctx.createBufferSource();
      nSrc.buffer = createNoiseBuffer(0.1);
      const nf = ctx.createBiquadFilter();
      nf.type = "bandpass";
      nf.frequency.value = 1400;
      nf.Q.value = 1.6;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, startAt);
      ng.gain.linearRampToValueAtTime(0.09, startAt + 0.01);
      ng.gain.exponentialRampToValueAtTime(0.001, startAt + 0.09);
      nSrc.connect(nf);
      nf.connect(ng);
      ng.connect(ctx.destination);
      nSrc.start(startAt);
      nSrc.stop(startAt + 0.1);
    },
    stamp(startFreq, endFreq) {
      if (!ctx || ctx.state !== "running") return;
      const startAt = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(startFreq, startAt);
      osc.frequency.exponentialRampToValueAtTime(endFreq, startAt + 0.09);
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.linearRampToValueAtTime(0.24, startAt + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, startAt + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startAt);
      osc.stop(startAt + 0.12);

      const nSrc = ctx.createBufferSource();
      nSrc.buffer = createNoiseBuffer(0.055);
      const nf = ctx.createBiquadFilter();
      nf.type = "highpass";
      nf.frequency.value = 1600;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, startAt);
      ng.gain.linearRampToValueAtTime(0.11, startAt + 0.005);
      ng.gain.exponentialRampToValueAtTime(0.001, startAt + 0.05);
      nSrc.connect(nf);
      nf.connect(ng);
      ng.connect(ctx.destination);
      nSrc.start(startAt);
      nSrc.stop(startAt + 0.055);
    },
  };

  if (ctx.state === "running") {
    return Promise.resolve(motor);
  }
  return Promise.race([
    ctx.resume().then(() => motor).catch(() => motor),
    new Promise((resolve) => setTimeout(() => resolve(motor), 160)),
  ]);
}

function acilisAnimasyonunuOynat(tekrar = false, opts = {}) {
  const onFinish =
    typeof opts.onFinish === "function"
      ? opts.onFinish
      : (typeof ilkAcilisGizlilikKartiniGoster === "function" ? ilkAcilisGizlilikKartiniGoster : null);
  const sesAcik =
    typeof opts.isSoundEnabled === "boolean"
      ? opts.isSoundEnabled
      : (typeof state === "undefined" ? true : state.data?.settings?.splashSound !== false);

  let splash = typeof document !== "undefined" ? document.getElementById("app-splash") : null;
  if (tekrar && typeof document !== "undefined") {
    if (splash) splash.remove();
    splash = document.createElement("div");
    splash.id = "app-splash";
    splash.className = "app-splash";
    splash.setAttribute("role", "presentation");
    splash.setAttribute("aria-hidden", "true");
    splash.innerHTML = SPLASH_TEMPLATE_HTML;
    document.body.prepend(splash);
  }
  if (!splash) {
    if (!tekrar && onFinish) onFinish();
    return;
  }

  acilisZamanlayicilariniTemizle();
  acilisSesleriniDurdur();

  let kapandi = false;
  const kapat = () => {
    if (kapandi) return;
    kapandi = true;
    acilisZamanlayicilariniTemizle();
    acilisSesleriniDurdur();
    splash.classList.add("is-hiding");
    setTimeout(() => {
      splash.remove();
      if (!tekrar && onFinish) onFinish();
    }, 440);
  };

  splash.addEventListener("click", kapat, { once: true });
  const azaltilmis =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  if (azaltilmis) {
    splash.classList.add("step-paper", "step-deer", "step-noko", "step-notes");
    aktifSplashZamanlayicilar.push(setTimeout(kapat, 320));
    return;
  }

  // Ses motoru uyandıktan sonra görsel + ses adımlarını aynı milisaniyede tetikle
  acilisSesMotoruHazirla(sesAcik).then((ses) => {
    if (kapandi) return;
    const planla = (ms, fn) => {
      aktifSplashZamanlayicilar.push(setTimeout(() => { if (!kapandi) fn(); }, ms));
    };

    planla(40, () => {
      splash.classList.add("step-paper");
      if (ses) ses.paper();
    });
    planla(560, () => {
      splash.classList.add("step-deer");
      if (ses) ses.deer();
    });
    planla(1180, () => {
      splash.classList.add("step-noko");
      if (ses) ses.stamp(215, 84);
    });
    planla(1660, () => {
      splash.classList.add("step-notes");
      if (ses) ses.stamp(265, 102);
    });
    planla(2750, kapat);
  });
}
