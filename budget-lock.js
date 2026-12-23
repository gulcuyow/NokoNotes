// NokoNotes — Bütçe Kilidi Modülü (4 Haneli PIN + Parmak İzi / Yüz Tanıma)
// Güvenli yerel özetleme (PIN düz metin saklanmaz) + iPhone Face ID / Android Parmak İzi desteği

let budgetUnlockedThisSession = false;

async function pinOzetle(pinStr) {
  const tuzlu = `nokonotes-pin-v1::${String(pinStr)}`;
  try {
    if (window.crypto?.subtle) {
      const buf = new TextEncoder().encode(tuzlu);
      const digest = await window.crypto.subtle.digest("SHA-256", buf);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
  } catch (_) {}

  // Dosya:// veya eski ortamlarda güvenli yedek özet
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

async function biyometrikDestekliMi() {
  try {
    if (
      typeof window.PublicKeyCredential !== "function" ||
      !window.isSecureContext
    ) {
      return false;
    }
    return await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch (_) {
    return false;
  }
}

function _bytesToB64(bytes) {
  let bin = "";
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin);
}

function _b64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function biyometrikKaydet() {
  if (!(await biyometrikDestekliMi())) return null;
  try {
    const challenge = new Uint8Array(32);
    window.crypto.getRandomValues(challenge);
    const userId = new Uint8Array(16);
    window.crypto.getRandomValues(userId);
    const cred = await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: { name: "NokoNotes" },
        user: { id: userId, name: "nokonotes-budget", displayName: "NokoNotes" },
        pubKeyCredParams: [{ alg: -7, type: "public-key" }, { alg: -257, type: "public-key" }],
        authenticatorSelection: {
          authenticatorAttachment: "platform",
          userVerification: "required",
        },
        timeout: 45000,
      },
    });
    if (!cred?.rawId) return null;
    return _bytesToB64(new Uint8Array(cred.rawId));
  } catch (_) {
    return null;
  }
}

async function biyometrikDogrula(credentialIdB64) {
  if (!credentialIdB64 || !(await biyometrikDestekliMi())) return false;
  try {
    const challenge = new Uint8Array(32);
    window.crypto.getRandomValues(challenge);
    const assertion = await navigator.credentials.get({
      publicKey: {
        challenge,
        allowCredentials: [{ id: _b64ToBytes(credentialIdB64), type: "public-key" }],
        userVerification: "required",
        timeout: 45000,
      },
    });
    return Boolean(assertion);
  } catch (_) {
    return false;
  }
}

function butceKilitliMi(settings) {
  if (!settings || !settings.budgetLockEnabled || !settings.budgetPinHash) return false;
  return !budgetUnlockedThisSession;
}

function butceKilidiniAc() {
  budgetUnlockedThisSession = true;
}

function butceyiTekrarKilitle() {
  budgetUnlockedThisSession = false;
}
