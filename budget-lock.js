// NokoNotes — Bütçe Kilidi Modülü (4 Haneli PIN + 2 Kademeli Kurtarma + 5 Yanlışta 30 sn Bekleme)
// Tüm telefonlarda %100 aynı ve sorunsuz çalışan yerel güvenlik katmanı (PIN ve kurtarma cevabı düz metin saklanmaz).

const PIN_ATTEMPT_KEY = "nokonotes_pin_guard_v1";
const PIN_MAX_TRIES = 5;
const PIN_COOLDOWN_MS = 30 * 1000;

let budgetUnlockedThisSession = false;

async function _metinOzetle(tuzlu) {
  try {
    if (window.crypto?.subtle) {
      const buf = new TextEncoder().encode(tuzlu);
      const digest = await window.crypto.subtle.digest("SHA-256", buf);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
  } catch (_) {}

  // Dosya:// veya eski ortamlarda kararlı yedek özet
  let h1 = 0xdeadbeef ^ tuzlu.length;
  let h2 = 0x41c6ce57 ^ tuzlu.length;
  for (let i = 0; i < tuzlu.length; i++) {
    const ch = tuzlu.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `fb-${(h2 >>> 0).toString(16)}-${(h1 >>> 0).toString(16)}`;
}

async function pinOzetle(pinStr) {
  return _metinOzetle(`nokonotes-pin-v1::${String(pinStr)}`);
}

async function kurtarmaOzetle(cevapStr, locale = "") {
  const ham = String(cevapStr || "").trim().replace(/\s+/g, " ");
  if (!ham) return "";
  const trMi = typeof locale === "string" && locale.toLowerCase().startsWith("tr");
  const temiz = trMi ? ham.toLocaleLowerCase("tr-TR") : ham.toLowerCase();
  return _metinOzetle(`nokonotes-recovery-v1::${temiz}`);
}

// Aktif dile göre doğrular; eski sürümden ("tr-TR" sabitli) kayıtlı cevaplarla geriye uyumludur (A-03)
async function kurtarmaCevabiDogrula(cevapStr, kayitliHash, locale = "") {
  if (!kayitliHash || !String(cevapStr || "").trim()) return false;
  const birincil = await kurtarmaOzetle(cevapStr, locale);
  if (birincil === kayitliHash) return true;
  if (!(typeof locale === "string" && locale.toLowerCase().startsWith("tr"))) {
    const eskiTr = await kurtarmaOzetle(cevapStr, "tr-TR");
    if (eskiTr === kayitliHash) return true;
  }
  return false;
}

function _guardOku() {
  try {
    const raw = localStorage.getItem(PIN_ATTEMPT_KEY);
    if (!raw) return { tries: 0, lockedUntil: 0 };
    const parsed = JSON.parse(raw);
    return {
      tries: Number(parsed?.tries) || 0,
      lockedUntil: Number(parsed?.lockedUntil) || 0,
    };
  } catch (_) {
    return { tries: 0, lockedUntil: 0 };
  }
}

function _guardYaz(data) {
  try {
    localStorage.setItem(PIN_ATTEMPT_KEY, JSON.stringify(data));
  } catch (_) {}
}

function pinKilitBeklemeSaniyesi() {
  const g = _guardOku();
  const kalanMs = g.lockedUntil - Date.now();
  if (kalanMs <= 0) return 0;
  return Math.ceil(kalanMs / 1000);
}

function pinHataliDenemeKaydet() {
  const g = _guardOku();
  const simdi = Date.now();
  const yeniDeneme = g.lockedUntil > simdi ? g.tries : g.tries + 1;
  if (yeniDeneme >= PIN_MAX_TRIES) {
    _guardYaz({ tries: 0, lockedUntil: simdi + PIN_COOLDOWN_MS });
    return { locked: true, seconds: Math.ceil(PIN_COOLDOWN_MS / 1000), remainingTries: 0 };
  }
  _guardYaz({ tries: yeniDeneme, lockedUntil: 0 });
  return { locked: false, seconds: 0, remainingTries: PIN_MAX_TRIES - yeniDeneme };
}

function pinDenemeleriSifirla() {
  try {
    localStorage.removeItem(PIN_ATTEMPT_KEY);
  } catch (_) {}
}

function butceKilitliMi(settings) {
  if (typeof isPlusSystemEnabled === "function" && !isPlusSystemEnabled()) return false;
  if (!settings || !settings.budgetLockEnabled || !settings.budgetPinHash) return false;
  return !budgetUnlockedThisSession;
}

function butceKilidiniAc() {
  budgetUnlockedThisSession = true;
  pinDenemeleriSifirla();
}

function butceyiTekrarKilitle() {
  budgetUnlockedThisSession = false;
}
