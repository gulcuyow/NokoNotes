/* ==========================================================================
   CervoCraft — Taşınabilir Bağımsız Stüdyo Marka Kiti (Sıfır Bağımlılık)
   Line Dry: Nonogram ve NokoNotes ortak stüdyo sabitleri.
   ========================================================================== */

const CERVOCRAFT_BRAND = Object.freeze({
  name: "CervoCraft",
  tagline: "INDIE APPS & GAMES",
  sealTagline: "INDIE STUDIO",
  byline: "by CervoCraft",
  email: "cervocraft@gmail.com",
  mailtoHref: "mailto:cervocraft@gmail.com",
});

const CERVOCRAFT_PALETTE = Object.freeze({
  deepForest: "#1E352F",
  warmTerracotta: "#C86B45",
  goldenOchre: "#D99841",
  softCream: "#F4EFEB",
  charcoalEspresso: "#2B2321",
});

const CERVOCRAFT_ASSETS = Object.freeze({
  monogramInkGold: "assets/brand/cervocraft-monogram-ink-gold.webp",
  monogramInk: "assets/brand/cervocraft-monogram-ink.webp",
  sealTerracotta: "assets/brand/cervocraft-seal-terracotta.webp",
});

const CERVOCRAFT_SUPPORT_PROMPTS = Object.freeze({
  tr: "Merhaba CervoCraft,\n(Yaşadığınız sorunu veya önerinizi buraya yazabilirsiniz.)",
  en: "Hi CervoCraft,\n(Describe your feedback or issue here.)",
  de: "Hallo CervoCraft,\n(Beschreibe hier kurz dein Feedback oder Problem.)",
  fr: "Bonjour CervoCraft,\n(Décrivez ici votre retour ou le problème rencontré.)",
  es: "Hola CervoCraft,\n(Describe aquí tu comentario o el problema encontrado.)",
  it: "Ciao CervoCraft,\n(Descrivi qui il tuo feedback o il problema riscontrato.)",
  ja: "CervoCraft様、\n（ご意見や不具合の内容をこちらにご記入ください。）",
});

/**
 * Gizlilik dostu, SDK gerektirmeyen ve RFC uyumlu (%20 boşluklu) destek mailto: bağlantısı üretir.
 * Yalnızca anonim tanı bilgisi (uygulama, sürüm, dil, platform, ekran) içerir; kullanıcı verisi eklemez.
 */
function buildSupportMailto(options) {
  const opts = options && typeof options === "object" ? options : {};
  const appName = String(opts.appName || CERVOCRAFT_BRAND.name).trim() || CERVOCRAFT_BRAND.name;
  const version = String(opts.version || "").trim().replace(/^v/i, "");
  const versionTag = version ? ` v${version}` : "";
  const langKey = String(opts.language || "en").trim().toLowerCase().slice(0, 2);
  const prompt = CERVOCRAFT_SUPPORT_PROMPTS[langKey] || CERVOCRAFT_SUPPORT_PROMPTS.en;

  const subject = `[${appName}${versionTag}] Feedback / Bug`;
  const metaLines = [`App: ${appName}${versionTag}`];
  if (opts.language && String(opts.language).trim()) metaLines.push(`Language: ${String(opts.language).trim()}`);
  if (opts.platform && String(opts.platform).trim()) metaLines.push(`Platform: ${String(opts.platform).trim()}`);
  if (opts.screen && String(opts.screen).trim()) metaLines.push(`Screen: ${String(opts.screen).trim()}`);

  const body = `${prompt}\n\n---\n${metaLines.join("\n")}`;
  return `${CERVOCRAFT_BRAND.mailtoHref}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
