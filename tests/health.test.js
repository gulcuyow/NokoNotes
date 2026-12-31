const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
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
test("Tüm kök ve script JS dosyaları sözdizimi açısından geçerli ve prepare-web/sw ile tutarlı", () => {
  const html = readRoot("index.html");
  const scriptFiles = [...html.matchAll(/<script\s+src="([^"]+\.js)"\s*><\/script>/g)].map((m) => m[1]);
  assert.ok(scriptFiles.length >= 13, "index.html içinde en az 13 script beklenir");

  const allJs = [
    ...new Set([
      ...scriptFiles,
      "sw.js",
      "scripts/prepare-web.js",
      "scripts/sync-version.js",
      "scripts/configure-android-release.js",
      "scripts/configure-ios.js",
    ]),
  ];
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

// 2. Sürüm senkronizasyonu ve Line Dry SemVer versionCode formülü (M-12)
test("Sürüm numarası package.json, app.js, sw.js, index.html ve sync-version arasında tutarlı", () => {
  const { computeVersionCode, syncVersions } = require("../scripts/sync-version");
  assert.equal(computeVersionCode("1.0.0"), 10000);
  assert.equal(computeVersionCode("1.0.1"), 10001);
  assert.equal(computeVersionCode("1.1.0"), 10100);
  assert.equal(computeVersionCode("2.4.3"), 20403);

  const pkg = JSON.parse(readRoot("package.json"));
  const res = syncVersions({ checkOnly: true, silent: true });
  assert.equal(res.version, pkg.version);
  assert.equal(res.versionCode, pkg.versionCode);
  assert.equal(pkg.versionCode, computeVersionCode(pkg.version));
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

// 9. Dialog çakışma (re-entrancy) koruması ve OCP modal kapatıcı kapsamı (Katman 1 & Katman 3)
test("dialogs.js üst üste açılan dialoglarda askıda Promise bırakmaz ve tüm HTML modalları kayıtlıdır", async () => {
  const makeEl = (hidden = true) => ({
    hidden,
    textContent: "",
    innerHTML: "",
    value: "",
    type: "text",
    step: "",
    inputMode: "text",
    children: [],
    focus() {},
    select() {},
    appendChild(c) { this.children.push(c); },
    addEventListener() {},
    querySelector() { return null; },
  });

  const elements = {
    "dialog-modal": makeEl(true),
    "dialog-title": makeEl(false),
    "dialog-message": makeEl(true),
    "dialog-input": makeEl(true),
    "dialog-cancel-btn": makeEl(false),
    "dialog-ok-btn": makeEl(false),
    "dialog-standard-actions": makeEl(false),
    "dialog-choice-actions": makeEl(true),
    "note-modal": makeEl(true),
  };

  const mockDocument = {
    getElementById: (id) => elements[id] || null,
    createElement: () => makeEl(false),
    querySelector: () => null,
    addEventListener() {},
  };

  const ctx = loadScripts(["dialogs.js"], {
    APP_BRAND_NAME: "NokoNotes",
    document: mockDocument,
  });

  // 1. dialog (prompt) açıkken 2. dialog (confirm) açılırsa 1. Promise null ile çözülmeli
  const p1 = ctx.pastelPrompt({ title: "İlk", defaultValue: "abc" });
  const p2 = ctx.pastelConfirm({ title: "İkinci", message: "Emin misin?" });
  assert.equal(await p1, null, "Önceki prompt dialogu null ile temiz kapanmalı");
  assert.equal(ctx.acikModaliKapat(), true, "Açık confirm dialogu Escape/Back ile kapanmalı");
  assert.equal(await p2, false, "Kapanan confirm dialogu false dönmeli");

  // OCP modal kapatıcı testi
  let kapandi = false;
  ctx.modalKapaticiKaydet("note-modal", () => {
    kapandi = true;
    elements["note-modal"].hidden = true;
  });
  elements["note-modal"].hidden = false;
  assert.equal(ctx.acikModaliKapat(), true);
  assert.equal(kapandi, true);

  // index.html içindeki tüm .modal-backdrop pencerelerinin tamamı kayıtlı veya dialog-modal olmalı
  const html = readRoot("index.html");
  const appJs = readRoot("app.js");
  const modalIds = [...html.matchAll(/<div\s+id="([^"]+)"\s+class="modal-backdrop"/g)].map((m) => m[1]);
  assert.equal(modalIds.length, 15, "index.html içinde 15 modal-backdrop beklenir");
  for (const id of modalIds) {
    if (id === "dialog-modal") continue;
    assert.ok(
      appJs.includes(`modalKapaticiKaydet("${id}"`),
      `${id} app.js içinde modalKapaticiKaydet ile kayıtlı olmalı`
    );
  }
});

// 10. Bozuk yedek / şema temizliği ve beforeunload event koruması (Katman 1 & storage.js)
test("veriyiNormalizeEt ve butceVerisiniDogrula bozuk veriyi NaN üretmeden temizler", () => {
  const ctx = loadScripts(["i18n.js", "themes.js", "shopping-smart.js", "budget.js", "storage.js"], {
    aktifDil: () => "tr",
    aktifLocale: () => "tr-TR",
    aktifParaBirimi: () => ({ code: "TRY", symbol: "₺" }),
  });

  const bozuk = {
    todos: [
      null,
      "bozuk",
      { text: "Tarihsiz", date: "gecersiz-tarih", remindBefore: "", color: "neon" },
      { id: "t-1", text: "Geçerli", date: "2026-12-25", done: 1 },
    ],
    notes: [null, 42, { title: "Not", body: "İçerik", color: "mor", pinned: "evet" }],
    shoppingLists: [null, "bozuk"],
    shopping: [null, { name: "Süt", qtyVal: "", listId: "olmayan" }],
    budget: {
      months: {
        "2026-12": { limit: "abc", cardPaid: -10, savedOut: NaN },
        "bozuk-ay": { limit: 999 },
      },
      transactions: [
        null,
        { monthKey: "2026-12", type: "expense", amount: "abc" },
        { monthKey: "2026-12", type: "expense", amount: "" },
        { monthKey: "2026-12", type: "expense", amount: null },
        { monthKey: "2026-12", type: "expense", amount: -50 },
        { monthKey: "gecersiz", type: "income", amount: 500 },
        { monthKey: "2026-12", type: "income", amount: 5000, category: "salary" },
        { monthKey: "2026-12", type: "expense", amount: 1200, category: "market", payment: "card" },
      ],
      savings: [null, { label: "Altın", amount: "xyz" }],
      customCategories: [
        null,
        { id: "bad", type: "unknown" },
        { id: "coffee", presetKey: "coffee", type: "expense", icon: "☕", color: "#9c6644", custom: true },
      ],
    },
    settings: { language: "tr", theme: "olmayan-tema" },
  };

  const temiz = ctx.veriyiNormalizeEt(bozuk);
  assert.equal(temiz.todos.length, 2);
  assert.equal(temiz.todos[0].date, undefined);
  assert.equal(temiz.todos[0].remindBefore, null);
  assert.equal(temiz.todos[0].color, "");
  assert.equal(temiz.todos[1].date, "2026-12-25");
  assert.equal(temiz.todos[1].done, true);

  assert.equal(temiz.notes.length, 1);
  assert.equal(temiz.notes[0].color, "yellow");
  assert.equal(temiz.notes[0].pinned, true);

  assert.equal(temiz.shoppingLists.length, 3);
  assert.equal(temiz.shopping.length, 1);
  assert.equal(temiz.shopping[0].qtyVal, undefined);
  assert.equal(temiz.shopping[0].listId, temiz.shoppingLists[0].id);

  assert.equal(temiz.budget.months["bozuk-ay"], undefined);
  assert.deepEqual(
    { ...temiz.budget.months["2026-12"] },
    { limit: 0, cardPaid: 0, savedOut: 0 }
  );
  assert.equal(temiz.budget.transactions.length, 2);
  assert.equal(temiz.budget.savings.length, 1);
  assert.equal(temiz.budget.savings[0].amount, 0);
  assert.equal(temiz.budget.customCategories.length, 1);
  assert.equal("name" in temiz.budget.customCategories[0], false, "presetKey kategorisine boş name eklenmemeli");

  // Temizlenen bütçe ile hesaplaAyOzeti sıfır NaN üretmeli
  ctx.state = { data: temiz };
  const ozet = ctx.hesaplaAyOzeti("2026-12");
  assert.equal(ozet.totalIncome, 5000);
  assert.equal(ozet.totalExpense, 1200);
  assert.equal(Number.isFinite(ozet.remainingBalance), true);

  // beforeunload Event benzeri bir nesne yanlışlıkla verileriKaydet'e geçse bile state.data korunmalı
  ctx.verileriKaydet({ isTrusted: true });
  const saklanan = JSON.parse(ctx.localStorage.getItem("listele_beni_veriler_v1"));
  assert.equal(Array.isArray(saklanan.todos), true);
  assert.equal(saklanan.todos.length, 2);
});

// 11. CI/CD güvenlik, paket kilidi, ortak workflow_call ve Line Dry imzalama sözleşmesi (M-06, M-11, M-13)
test("CI workflow dosyalari, package-lock.json ve setup-android-assets.sh guvenlik kurallarina uyar", () => {
  const pkg = JSON.parse(readRoot("package.json"));
  const lockRaw = readRoot("package-lock.json");
  const lock = JSON.parse(lockRaw);
  assert.equal(lock.version, pkg.version, "package-lock.json sürümü package.json ile uyumlu olmalı");

  const setupSh = readRoot("scripts/setup-android-assets.sh");
  assert.equal(setupSh.includes("\r"), false, "setup-android-assets.sh LF satir sonu kullanmali");
  const capSyncCount = (setupSh.match(/npx cap sync android/g) || []).length;
  assert.equal(capSyncCount, 1, "setup-android-assets.sh icinde cap sync yalnizca 1 kez cagrilmali");

  const apkYml = readRoot(".github/workflows/build-android-apk.yml");
  const relYml = readRoot(".github/workflows/build-android-release.yml");

  // Ana motor (build-android-apk.yml) güvenlik, DRY ve kalite kapısı kuralları
  assert.match(apkYml, /build-android:[\s\S]*?permissions:\r?\n\s+contents: read/, "build-android job contents: read iznine sahip olmali");
  assert.ok(apkYml.includes("timeout-minutes:"), "apk workflow timeout-minutes eksik");
  assert.ok(apkYml.includes("workflow_call:"), "apk workflow yeniden kullanilabilir workflow_call desteklemeli");
  assert.ok(apkYml.includes("npm ci"), "apk workflow npm ci kullanmali");
  assert.equal(apkYml.includes("npm install"), false, "apk workflow npm install yerine npm ci kullanmali");
  assert.ok(apkYml.includes("npm test"), "apk workflow derleme oncesi npm test eksik");
  assert.ok(apkYml.includes("bash scripts/setup-android-assets.sh"), "apk workflow ortak setup-android-assets.sh eksik");
  assert.ok(apkYml.includes("paths-ignore:"), "apk workflow paths-ignore eksik");
  assert.ok(apkYml.includes("cancel-in-progress: ${{ !startsWith(github.ref, 'refs/tags/') }}"), "apk workflow tag-korumali concurrency eksik");
  assert.ok(apkYml.includes("trap 'rm -f"), "apk workflow keystore trap temizligi eksik");
  assert.ok(apkYml.includes("jarsigner -verify"), "apk workflow jarsigner imza dogrulamasi eksik");

  for (const key of [
    "ANDROID_KEYSTORE_BASE64",
    "ANDROID_KEYSTORE_PASSWORD",
    "ANDROID_KEY_ALIAS",
    "ANDROID_KEY_PASSWORD",
  ]) {
    assert.ok(apkYml.includes(`\${${key}:-}`), `apk workflow ${key} kontrolu eksik`);
  }

  // İnce çağırıcı (build-android-release.yml) Line Dry modelinde tek kaynagi cagirmali
  assert.ok(relYml.includes("uses: ./.github/workflows/build-android-apk.yml"), "release workflow ana workflow'u cagirmali");
  assert.ok(relYml.includes("build_aab: true"), "release workflow build_aab: true gecmeli");
  assert.ok(relYml.includes("require_signing: true"), "release workflow require_signing: true gecmeli");
  assert.ok(relYml.includes("tags:"), "release workflow v* tag tetikleyicisi icermeli");
  assert.ok(relYml.includes("secrets: inherit"), "release workflow secrets: inherit icermeli");

  // Hiçbir workflow'da secret satırı doğrudan shell komutuna gömülmemeli (yalnızca env: ataması olmalı)
  for (const [name, yml] of [["apk", apkYml], ["release", relYml]]) {
    const secretLines = yml.split(/\r?\n/).filter((line) => line.includes("${{ secrets."));
    for (const line of secretLines) {
      assert.match(line, /^\s+[A-Z0-9_]+:\s*\$\{\{\s*secrets\.[A-Z0-9_]+\s*\}\}\s*$/, `${name}: secret dogrudan run satirina gomulemez -> ${line}`);
    }
  }
});

// 12. CervoCraft stüdyo marka kiti ve com.cervocraft.nokonotes paket kimliği bütünlüğü
test("CervoCraft marka varliklari, brand.js, paket kimligi ve gizlilik sayfasi tutarlidir", () => {
  const ctx = loadScripts(["brand.js"]);
  const { CERVOCRAFT_BRAND, CERVOCRAFT_PALETTE, CERVOCRAFT_ASSETS, buildSupportMailto } = vm.runInContext(
    "({ CERVOCRAFT_BRAND, CERVOCRAFT_PALETTE, CERVOCRAFT_ASSETS, buildSupportMailto })",
    ctx
  );
  assert.equal(CERVOCRAFT_BRAND.name, "CervoCraft");
  assert.equal(CERVOCRAFT_BRAND.byline, "by CervoCraft");
  assert.equal(CERVOCRAFT_BRAND.email, "cervocraft@gmail.com");
  assert.equal(CERVOCRAFT_PALETTE.deepForest, "#1E352F");
  assert.equal(CERVOCRAFT_PALETTE.warmTerracotta, "#C86B45");

  const trSupport = buildSupportMailto({
    appName: "NokoNotes",
    version: "1.0.0",
    language: "tr",
    platform: "android",
    screen: "393x851",
  });
  assert.ok(trSupport.startsWith("mailto:cervocraft@gmail.com?subject="));
  assert.equal(trSupport.includes("+"), false, "mailto: bosluklari %20 olarak kodlanmali (+ degil)");
  assert.ok(decodeURIComponent(trSupport).includes("[NokoNotes v1.0.0] Feedback / Bug"));
  assert.ok(decodeURIComponent(trSupport).includes("Merhaba CervoCraft"));
  assert.ok(decodeURIComponent(trSupport).includes("Platform: android"));
  assert.ok(decodeURIComponent(trSupport).includes("Screen: 393x851"));

  for (const [langCode, expectedGreeting] of [
    ["tr", "Merhaba CervoCraft"],
    ["en", "Hi CervoCraft"],
    ["en-GB", "Hi CervoCraft"],
    ["de", "Hallo CervoCraft"],
    ["fr", "Bonjour CervoCraft"],
    ["es", "Hola CervoCraft"],
    ["it", "Ciao CervoCraft"],
    ["ja", "CervoCraft様"],
    ["ko", "Hi CervoCraft"],
  ]) {
    const href = buildSupportMailto({ appName: "NokoNotes", version: "1.0.0", language: langCode });
    assert.ok(
      decodeURIComponent(href).includes(expectedGreeting),
      `${langCode} icin destek e-posta selamlamasi beklenir: ${expectedGreeting}`
    );
  }

  const appJs = readRoot("app.js");
  assert.ok(appJs.includes("buildSupportMailto("), "app.js destek e-postasi icin buildSupportMailto kullanmali");

  const prepareWeb = readRoot("scripts/prepare-web.js");
  const swJs = readRoot("sw.js");
  for (const relAsset of Object.values(CERVOCRAFT_ASSETS)) {
    assert.ok(fs.existsSync(path.join(ROOT, relAsset)), `Eksik CervoCraft marka gorseli: ${relAsset}`);
    const baseName = path.basename(relAsset);
    assert.ok(prepareWeb.includes(baseName), `${baseName} prepare-web.js icinde eksik`);
    assert.ok(swJs.includes(`./${relAsset}`), `./${relAsset} sw.js APP_ASSETS icinde eksik`);
  }

  const capConfig = JSON.parse(readRoot("capacitor.config.json"));
  assert.equal(capConfig.appId, "com.cervocraft.nokonotes");

  const cfgAndroid = readRoot("scripts/configure-android-release.js");
  assert.equal(cfgAndroid.includes("com.nokonotes.app"), false, "configure-android-release.js icinde eski com.nokonotes.app kalmamali");
  assert.ok(cfgAndroid.includes("capacitor.config.json"), "configure-android-release.js appId'yi capacitor.config.json'dan okumali");

  const playGuide = readRoot("docs/play-store/PLAY-CONSOLE-REHBERI.md");
  assert.ok(playGuide.includes("com.cervocraft.nokonotes"), "PLAY-CONSOLE-REHBERI.md yeni appId icermeli");
  assert.equal(playGuide.includes("com.nokonotes.app"), false, "PLAY-CONSOLE-REHBERI.md eski appId icermemeli");

  const privacyHtml = readRoot("docs/privacy-policy.html");
  assert.ok(privacyHtml.includes("CervoCraft"), "privacy-policy.html CervoCraft imzasi icermeli");
  assert.ok(privacyHtml.includes("com.cervocraft.nokonotes"), "privacy-policy.html paket kimligi icermeli");
  assert.ok(privacyHtml.includes("cervocraft@gmail.com"), "privacy-policy.html cervocraft@gmail.com icermeli");
  assert.ok(privacyHtml.includes("cervocraft-monogram-ink-gold.webp"), "privacy-policy.html CervoCraft monogrami icermeli");

  assert.ok(fs.existsSync(path.join(ROOT, "docs/walkthrough_master.md")), "docs/walkthrough_master.md mevcut olmali");
  assert.ok(fs.existsSync(path.join(ROOT, "docs/cervocraft-standard.md")), "docs/cervocraft-standard.md mevcut olmali");
});

// 13. Turnkey iOS hazirligi, PrivacyInfo.xcprivacy, configure-ios.js ve manuel ios-build.yml sozlesmesi
test("Turnkey iOS yapilandirmasi, gizlilik manifesti ve macOS CI kurallari CervoCraft standardina uyar", () => {
  const pkg = JSON.parse(readRoot("package.json"));
  assert.match(pkg.dependencies["@capacitor/ios"], /^\^8\./, "@capacitor/ios ^8.x tanimli olmali");
  assert.ok(pkg.scripts["ios:configure"].includes("configure-ios.js"), "ios:configure scripti eksik");

  const capConfig = JSON.parse(readRoot("capacitor.config.json"));
  assert.equal(capConfig.ios.contentInset, "never");
  assert.equal(capConfig.ios.allowsLinkPreview, false);
  assert.equal(capConfig.ios.zoomEnabled, false);

  const privacyXml = readRoot("ios-templates/PrivacyInfo.xcprivacy");
  assert.ok(privacyXml.includes("<key>NSPrivacyTracking</key>"));
  assert.ok(privacyXml.includes("<false/>"));
  assert.ok(privacyXml.includes("NSPrivacyAccessedAPICategoryUserDefaults"));
  assert.ok(privacyXml.includes("<string>CA92.1</string>"));

  const iosMod = require("../scripts/configure-ios");
  assert.equal(iosMod.computeIosBuildNumber("1.0.0"), 10000);
  assert.throws(() => iosMod.computeIosBuildNumber("1.100.0"));

  const samplePlist = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
\t<key>CFBundleDisplayName</key>
\t<string>App</string>
\t<key>UISupportedInterfaceOrientations</key>
\t<array>
\t\t<string>UIInterfaceOrientationPortrait</string>
\t\t<string>UIInterfaceOrientationLandscapeLeft</string>
\t</array>
</dict>
</plist>
`;
  const patchedPlist = iosMod.patchInfoPlist(samplePlist, { appName: "NokoNotes" });
  assert.ok(patchedPlist.includes("<key>CFBundleDisplayName</key>\n\t<string>NokoNotes</string>"));
  assert.ok(patchedPlist.includes("<key>ITSAppUsesNonExemptEncryption</key>\n\t<false/>"));
  assert.ok(patchedPlist.includes("<string>en-GB</string>") && patchedPlist.includes("<string>ja</string>"));
  assert.equal(patchedPlist.includes("GADApplicationIdentifier"), false, "Reklamsiz NokoNotes AdMob ID icermemeli");
  assert.equal(iosMod.patchInfoPlist(patchedPlist, { appName: "NokoNotes" }), patchedPlist, "patchInfoPlist idempotent olmali");

  const samplePbx = `// !$*UTF8*$!
{
\tobjects = {
/* Begin PBXBuildFile section */
\t\tAAA1 /* public in Resources */ = {isa = PBXBuildFile; fileRef = AAA2 /* public */; };
/* End PBXBuildFile section */
/* Begin PBXFileReference section */
\t\tBBB1 /* Info.plist */ = {isa = PBXFileReference; lastKnownFileType = text.plist.xml; path = Info.plist; sourceTree = "<group>"; };
/* End PBXFileReference section */
/* Begin PBXGroup section */
\t\tCCC1 /* App */ = {
\t\t\tisa = PBXGroup;
\t\t\tchildren = (
\t\t\t\tBBB1 /* Info.plist */,
\t\t\t);
\t\t\tpath = App;
\t\t\tsourceTree = "<group>";
\t\t};
/* End PBXGroup section */
/* Begin PBXProject section */
\t\tDDD1 /* Project object */ = {
\t\t\tisa = PBXProject;
\t\t\tattributes = { TargetAttributes = { EEE1 = { ProvisioningStyle = Automatic; }; }; };
\t\t\tknownRegions = (
\t\t\t\ten,
\t\t\t\tBase,
\t\t\t);
\t\t};
/* End PBXProject section */
/* Begin PBXResourcesBuildPhase section */
\t\tFFF1 /* Resources */ = {
\t\t\tisa = PBXResourcesBuildPhase;
\t\t\tfiles = (
\t\t\t\tAAA1 /* public in Resources */,
\t\t\t);
\t\t};
/* End PBXResourcesBuildPhase section */
/* Begin XCBuildConfiguration section */
\t\t1111 /* Release */ = {
\t\t\tisa = XCBuildConfiguration;
\t\t\tbuildSettings = {
\t\t\t\tCODE_SIGN_STYLE = Automatic;
\t\t\t\tCURRENT_PROJECT_VERSION = 1;
\t\t\t\tINFOPLIST_FILE = App/Info.plist;
\t\t\t\tMARKETING_VERSION = 1.0;
\t\t\t\tTARGETED_DEVICE_FAMILY = "1";
\t\t\t};
\t\t\tname = Release;
\t\t};
/* End XCBuildConfiguration section */
\t};
}
`;
  const patchedPbx = iosMod.patchPbxproj(samplePbx, {
    marketingVersion: "1.0.0",
    buildNumber: 10000,
    signing: { teamId: "TEAM123456", profileUuid: "11111111-2222-3333-4444-555555555555" },
  });
  assert.ok(patchedPbx.includes("MARKETING_VERSION = 1.0.0;"));
  assert.ok(patchedPbx.includes("CURRENT_PROJECT_VERSION = 10000;"));
  assert.ok(patchedPbx.includes('TARGETED_DEVICE_FAMILY = "1,2";'));
  assert.ok(patchedPbx.includes("PrivacyInfo.xcprivacy in Resources"));
  assert.ok(patchedPbx.includes("DEVELOPMENT_TEAM = TEAM123456;"));
  assert.equal(
    iosMod.patchPbxproj(patchedPbx, {
      marketingVersion: "1.0.0",
      buildNumber: 10000,
      signing: { teamId: "TEAM123456", profileUuid: "11111111-2222-3333-4444-555555555555" },
    }),
    patchedPbx,
    "patchPbxproj idempotent olmali"
  );

  // Gecici klasorde uc-uca duman testi
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "nokonotes-ios-test-"));
  try {
    const appDir = path.join(tmp, "App/App");
    const projDir = path.join(tmp, "App/App.xcodeproj");
    fs.mkdirSync(appDir, { recursive: true });
    fs.mkdirSync(projDir, { recursive: true });
    fs.writeFileSync(path.join(appDir, "Info.plist"), samplePlist, "utf8");
    fs.writeFileSync(path.join(projDir, "project.pbxproj"), samplePbx, "utf8");

    const res = iosMod.configureIosProject({ iosDir: tmp });
    assert.equal(res.marketingVersion, pkg.version);
    assert.equal(res.buildNumber, pkg.versionCode);
    assert.ok(fs.existsSync(path.join(appDir, "PrivacyInfo.xcprivacy")));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  const iosYml = readRoot(".github/workflows/ios-build.yml");
  assert.ok(iosYml.includes("workflow_dispatch:"));
  assert.equal(/^\s*push:/m.test(iosYml), false, "ios-build.yml push uzerinde otomatik tetiklenmemeli");
  assert.ok(iosYml.includes("macos-15"));
  assert.ok(iosYml.includes("timeout-minutes:"));
  assert.ok(iosYml.includes("contents: read"));
  assert.ok(iosYml.includes("--packagemanager CocoaPods"));
  assert.ok(iosYml.includes("com.cervocraft.nokonotes"));
  assert.ok(iosYml.includes("npm ci"));
  assert.ok(iosYml.includes("npm test"));
  const iosSecretLines = iosYml.split(/\r?\n/).filter((line) => line.includes("${{ secrets."));
  for (const line of iosSecretLines) {
    assert.match(line, /^\s+[A-Z0-9_]+:\s*\$\{\{\s*secrets\.[A-Z0-9_]+\s*\}\}\s*$/, `ios: secret env disinda kullanilamaz -> ${line}`);
  }
});
