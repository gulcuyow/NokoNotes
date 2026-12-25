const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const crypto = require("node:crypto");

const ROOT = path.resolve(__dirname, "..");

function readRoot(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

function flatten(obj, prefix = "") {
  const out = {};
  for (const [k, v] of Object.entries(obj || {})) {
    const next = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      Object.assign(out, flatten(v, next));
    } else {
      out[next] = v;
    }
  }
  return out;
}

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem(k) { return store.has(k) ? store.get(k) : null; },
    setItem(k, v) { store.set(k, String(v)); },
    removeItem(k) { store.delete(k); },
    clear() { store.clear(); },
  };
}

function loadScripts(fileNames, extraGlobals = {}) {
  const localStorage = createMemoryStorage();
  const ctx = {
    console,
    navigator: { language: "tr-TR" },
    localStorage,
    TextEncoder,
    Uint8Array,
    crypto: crypto.webcrypto,
    setTimeout,
    clearTimeout,
    ...extraGlobals,
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  for (const f of fileNames) {
    vm.runInContext(readRoot(f), ctx, { filename: f });
  }
  return ctx;
}

// 1. Sözdizimi ve paketleme bütünlüğü
test("Tüm kök JS dosyaları sözdizimi açısından geçerli ve prepare-web/sw ile tutarlı", () => {
  const html = readRoot("index.html");
  const scriptFiles = [...html.matchAll(/<script\s+src="([^"]+\.js)"\s*><\/script>/g)].map((m) => m[1]);
  assert.ok(scriptFiles.length >= 9, "index.html içinde en az 9 script beklenir");

  const allJs = [...new Set([...scriptFiles, "sw.js"])];
  for (const f of allJs) {
    assert.doesNotThrow(() => new vm.Script(readRoot(f), { filename: f }), `${f} sözdizimi hatası`);
  }

  const prepareWeb = readRoot("scripts/prepare-web.js");
  const swJs = readRoot("sw.js");
  for (const f of scriptFiles) {
    assert.ok(prepareWeb.includes(`'${f}'`) || prepareWeb.includes(`"${f}"`), `${f} prepare-web.js içinde eksik`);
    assert.ok(swJs.includes(`./${f}`), `${f} sw.js APP_ASSETS içinde eksik`);
  }
});

// 2. Sürüm senkronizasyonu
test("Sürüm numarası package.json, app.js, sw.js ve index.html arasında tutarlı", () => {
  const pkg = JSON.parse(readRoot("package.json"));
  const appJs = readRoot("app.js");
  const swJs = readRoot("sw.js");
  const html = readRoot("index.html");

  const appVer = appJs.match(/APP_VERSION\s*=\s*"([^"]+)"/)?.[1];
  const swVer = swJs.match(/CACHE_NAME\s*=\s*"nokonotes-v([^"]+)"/)?.[1];
  const htmlVer = html.match(/id="app-version-footer"[^>]*>[^<]*v([0-9]+\.[0-9]+\.[0-9]+)/)?.[1];

  assert.equal(appVer, pkg.version, "app.js APP_VERSION uyumsuz");
  assert.equal(swVer, pkg.version, "sw.js CACHE_NAME uyumsuz");
  assert.equal(htmlVer, pkg.version, "index.html footer sürümü uyumsuz");
});

// 3. 8 dil i18n eşitliği ve HTML anahtar kontrolü
test("8 dilin tamamında i18n anahtarları %100 eşit ve HTML anahtarları eksiksiz", () => {
  const ctx = loadScripts(["i18n.js"]);
  const { LANGUAGES, TRANSLATIONS } = vm.runInContext("({ LANGUAGES, TRANSLATIONS })", ctx);
  assert.equal(LANGUAGES.length, 8);

  const trFlat = flatten(TRANSLATIONS.tr);
  const trKeys = Object.keys(trFlat);
  assert.ok(trKeys.length > 300);

  for (const lang of LANGUAGES) {
    const curFlat = flatten(TRANSLATIONS[lang.code]);
    const missing = trKeys.filter((k) => !(k in curFlat));
    const extra = Object.keys(curFlat).filter((k) => !(k in trFlat));
    assert.deepEqual(missing, [], `${lang.code} eksik anahtarlar`);
    assert.deepEqual(extra, [], `${lang.code} fazla anahtarlar`);
  }

  const html = readRoot("index.html");
  const htmlKeys = [...html.matchAll(/data-i18n(?:-placeholder)?="([^"]+)"/g)].map((m) => m[1]);
  const missingHtml = htmlKeys.filter((k) => !(k in trFlat));
  assert.deepEqual(missingHtml, [], "index.html içinde sözlükte olmayan data-i18n anahtarı var");
});

// 4. Çok dilli akıllı alışveriş reyon sınıflandırıcısı (M-07)
test("detectShoppingCategory çok dilli büyük/küçük I ve tam kelime eşleşmesinde doğru çalışır", () => {
  const ctx = loadScripts(["shopping-smart.js"]);
  const run = (expr) => vm.runInContext(expr, ctx);

  assert.equal(run('temizleUrunAdi("  Süt.  ")'), "Süt");
  assert.equal(run('detectShoppingCategory("Ispanak", "tr-TR")'), "produce");
  assert.equal(run('detectShoppingCategory("ICE TEA", "en-US")'), "drinks");
  assert.equal(run('detectShoppingCategory("INSALATA", "it-IT")'), "produce");
  assert.equal(run('detectShoppingCategory("牛乳", "ja-JP")'), "dairy");
  assert.equal(run('detectShoppingCategory("su", "tr-TR")'), "drinks");
  assert.equal(run('detectShoppingCategory("sucuk", "tr-TR")'), "meat");
});

// 5. Bütçe kilidi PIN & kurtarma cevabı locale güvenliği (A-03)
test("kurtarmaOzetle ve kurtarmaCevabiDogrula yabancı dillerde büyük I hatası yapmaz ve 5 yanlışta kilitler", async () => {
  const ctx = loadScripts(["budget-lock.js"]);

  const enUpper = await ctx.kurtarmaOzetle("Italy", "en-US");
  const enLower = await ctx.kurtarmaOzetle("italy", "en-US");
  assert.equal(enUpper, enLower, "en-US için Italy === italy olmalı");

  const itUpper = await ctx.kurtarmaOzetle("Italia", "it-IT");
  const itLower = await ctx.kurtarmaOzetle("italia", "it-IT");
  assert.equal(itUpper, itLower, "it-IT için Italia === italia olmalı");

  const trUpper = await ctx.kurtarmaOzetle("Ispanak", "tr-TR");
  const trLower = await ctx.kurtarmaOzetle("ıspanak", "tr-TR");
  assert.equal(trUpper, trLower, "tr-TR için Ispanak === ıspanak olmalı");

  // Eski sürümden ("tr-TR" sabitli) kaydedilmiş hash ile geriye uyumluluk
  const legacyHash = await ctx.kurtarmaOzetle("Italy", "tr-TR");
  assert.equal(await ctx.kurtarmaCevabiDogrula("Italy", legacyHash, "en-US"), true);

  // 5 yanlış denemede 30 sn bekleme ve sıfırlama
  ctx.pinDenemeleriSifirla();
  assert.equal(ctx.pinKilitBeklemeSaniyesi(), 0);
  for (let i = 0; i < 4; i++) {
    const r = ctx.pinHataliDenemeKaydet();
    assert.equal(r.locked, false);
  }
  const fifth = ctx.pinHataliDenemeKaydet();
  assert.equal(fifth.locked, true);
  assert.ok(ctx.pinKilitBeklemeSaniyesi() > 0);
  ctx.pinDenemeleriSifirla();
  assert.equal(ctx.pinKilitBeklemeSaniyesi(), 0);
});

// 6. Hatırlatıcı tekrar ufukları, çift bildirim ve imza değişim tespiti (A-02, B-05)
test("reminders.js tekrar ufukları, ay sonu clamping, çift bildirim ve imza tespiti doğru çalışır", () => {
  const ctx = loadScripts(["reminders.js"]);

  assert.equal(ctx.tekrarTarihleriniUret("2026-01-01", "daily").length, 90);
  assert.equal(ctx.tekrarTarihleriniUret("2026-01-01", "weekly").length, 52);
  const monthly = ctx.tekrarTarihleriniUret("2026-01-31", "monthly");
  assert.equal(monthly.length, 24);
  assert.equal(monthly[1], "2026-02-28", "31 Ocak sonrası 28 Şubat olmalı");
  assert.equal(ctx.tekrarTarihleriniUret("2026-05-10", "yearly").length, 5);

  const cift = ctx.gorevBildirimAdaylariUret(
    { id: "t-1", text: "Randevu", date: "2027-01-10", time: "14:00", remindBefore: 15, done: false },
    "tr"
  );
  assert.equal(cift.length, 2);
  assert.equal(cift[0].key, "t-1::early");
  assert.equal(cift[1].key, "t-1::exact");

  const tek = ctx.gorevBildirimAdaylariUret(
    { id: "t-2", text: "İlaç", date: "2027-01-10", time: "09:00", remindBefore: 0, done: false },
    "tr"
  );
  assert.equal(tek.length, 1);

  const todosA = [
    { id: "t-1", text: "Randevu", date: "2027-01-10", time: "14:00", remindBefore: 15, done: false },
    { id: "t-normal", text: "Süt al", done: false },
  ];
  const todosB = [
    { id: "t-1", text: "Randevu", date: "2027-01-10", time: "14:00", remindBefore: 15, done: false },
    { id: "t-normal", text: "Süt al", done: true },
    { id: "t-normal2", text: "Ekmek al", done: false },
  ];
  assert.equal(
    ctx.bildirimImzasiUret(todosA, "tr"),
    ctx.bildirimImzasiUret(todosB, "tr"),
    "Bildirimsiz görev değişiminde imza sabit kalmalı"
  );
  assert.notEqual(
    ctx.bildirimImzasiUret(todosA, "tr"),
    ctx.bildirimImzasiUret(todosA, "en"),
    "Dil değişiminde imza güncellenmeli"
  );
});

// 7. Bütçe matematiği ve devir (carryover) düzenleme senkronu (A-06)
test("hesaplaAyOzeti kredi kartında çift sayım yapmaz ve devir düzenlemesi savedOut tutarını korur", () => {
  const state = {
    data: {
      budget: {
        months: {
          "2026-12": { limit: 10000, cardPaid: 1000, savedOut: 500 },
          "2027-01": { limit: 0, cardPaid: 0, savedOut: 0 },
        },
        transactions: [
          { id: "1", monthKey: "2026-12", type: "income", amount: 12000, category: "salary", payment: "cash" },
          { id: "2", monthKey: "2026-12", type: "expense", amount: 2000, category: "market", payment: "cash" },
          { id: "3", monthKey: "2026-12", type: "expense", amount: 3000, category: "clothing", payment: "card" },
          { id: "4", monthKey: "2027-01", type: "income", amount: 500, category: "carryover", carryoverFromMonth: "2026-12", payment: "cash" },
        ],
        customCategories: [],
        savings: [],
      },
      settings: { language: "tr", currency: "TRY" },
    },
  };
  const ctx = loadScripts(["i18n.js", "budget.js"], {
    state,
    aktifDil: () => "tr",
    aktifLocale: () => "tr-TR",
    aktifParaBirimi: () => ({ code: "TRY", symbol: "₺" }),
  });

  const ozet = ctx.hesaplaAyOzeti("2026-12");
  assert.equal(ozet.totalIncome, 12000);
  assert.equal(ozet.totalExpense, 5000);
  assert.equal(ozet.netBalance, 7000);
  assert.equal(ozet.cardDue, 2000);
  assert.equal(ozet.cashInHand, 8500); // 12000 - 2000 nakit - 1000 kart odemesi - 500 devir
  assert.equal(ozet.remainingBalance, 8500); // Seçenek A: ödenmemiş kart Kartı Öde deyince düşer
  assert.equal(ozet.limitPct, 50);

  // Devir tutarı 500 -> 800 düzenlenirse 2026-12 savedOut 800 olmalı
  const devirTx = state.data.budget.transactions[3];
  ctx.devirDuzenlemedeSavedOutGuncelle(state.data.budget.months, devirTx, 500, "carryover", 800, "carryover");
  assert.equal(state.data.budget.months["2026-12"].savedOut, 800);

  // Devir kategorisi başka kategoriye çevrilirse 2026-12 savedOut 0'a düşmeli ve bağlantı kalkmalı
  ctx.devirDuzenlemedeSavedOutGuncelle(state.data.budget.months, devirTx, 800, "carryover", 800, "extra");
  assert.equal(state.data.budget.months["2026-12"].savedOut, 0);
  assert.equal(devirTx.carryoverFromMonth, undefined);
});

// 8. Koyu tema tespiti ve Plus limit kuralları (B-02, M-17)
test("temaKoyuMu ve entitlements limit kuralları tutarlı çalışır", () => {
  const ctx = loadScripts(["i18n.js", "themes.js", "entitlements.js"]);

  for (const darkId of ["night", "nightsky", "space", "halloween", "is_iceland"]) {
    assert.equal(ctx.temaKoyuMu(darkId), true, `${darkId} koyu tema olmalı`);
  }
  for (const lightId of ["day", "spring", "aqua2027", "colorblind"]) {
    assert.equal(ctx.temaKoyuMu(lightId), false, `${lightId} açık tema olmalı`);
  }

  assert.equal(ctx.canAddMore("shoppingLists", 2), true);
  assert.equal(ctx.canAddMore("shoppingLists", 3), false);

  // B-02: style.css içinde koyu tema ID tekrarı kalmamış olmalı (data-dark="true" kullanılır)
  const css = readRoot("style.css");
  assert.equal(css.includes('[data-theme="nightsky"]'), false, "style.css içinde data-theme=nightsky tekrarı olmamalı");
  assert.ok(css.includes('[data-dark="true"]'), "style.css içinde [data-dark=true] kuralı bulunmalı");
});
