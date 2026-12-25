/* ==========================================================================
   NokoNotes — Yerel Depolama, Veri Doğrulama (Migration), Pano & Paylaşım
   Tek sorumluluk: localStorage kalıcılığı, şema güvenliği, varsayılan veri
   üretimi, pano kopyalama ve dosya indirme / yerel paylaşım köprüsü.
   ========================================================================== */

const STORAGE_KEY = "listele_beni_veriler_v1";
const VARSAYILAN_SEKME_SIRASI = ["todo", "shopping", "notes", "budget"];
const GECERLI_NOT_RENKLERI = ["yellow", "lilac", "mint", "peach"];
const GECERLI_GOREV_RENKLERI = ["", "yellow", "mint", "blue", "peach", "lilac"];

let depolamaUyarisiGosterildi = false;

function _gecerliNesneMi(val) {
  return Boolean(val && typeof val === "object" && !Array.isArray(val));
}

function _guvenliPozitifSayi(val) {
  if (
    val === null ||
    val === undefined ||
    typeof val === "boolean" ||
    (typeof val === "string" && !val.trim())
  ) {
    return null;
  }
  const n = Number(val);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

// Varsayılan başlangıç alışveriş listeleri
function varsayilanAlisverisListeleri() {
  return [
    { id: "sl-market", defaultKey: "market", name: "Market", icon: "🛒", groceryMode: true,  grouped: false, autoGroup: false },
    { id: "sl-books",  defaultKey: "books",  name: "Kitap",  icon: "📚", groceryMode: false, grouped: false, autoGroup: false },
    { id: "sl-care",   defaultKey: "care",   name: "Bakım",  icon: "✨", groceryMode: false, grouped: false, autoGroup: false },
  ];
}

// İlk açılış için seçili dile uygun para birimi üretir
function dileGoreParaBirimi(lang) {
  if (lang === "tr") return "TRY";
  if (lang === "ja") return "JPY";
  if (lang === "en-GB") return "GBP";
  if (lang === "it" || lang === "de" || lang === "fr" || lang === "es") return "EUR";
  return "USD";
}

function varsayilanVerilerOlustur(lang = detectBrowserLanguage()) {
  return {
    todos: [],
    shoppingLists: varsayilanAlisverisListeleri(),
    shopping: [],
    notes: [],
    budget: varsayilanButceVerisi(),
    settings: {
      language: lang,
      currency: dileGoreParaBirimi(lang),
      currencyManual: false,
      theme: "day",
      userName: "",
      avatar: "🦌",
      tabOrder: [...VARSAYILAN_SEKME_SIRASI],
      autoSortTabs: false,
      hideVaultTip: false,
      fontSize: "normal",
      splashSound: true,
      privacyAcknowledged: false,
      budgetLockEnabled: false,
      budgetPinHash: "",
      budgetRecoveryQ: "",
      budgetRecoveryAHash: "",
    },
  };
}

// Eski ve yeni tüm tema kimliklerini doğrular (42 tema desteği)
function temayiNormalizeEt(temaId) {
  if (typeof temaGecerliMi === "function" && temaGecerliMi(temaId)) return temaId;
  if (typeof THEMES !== "undefined" && THEMES.some((th) => th.id === temaId)) return temaId;
  const eslestirme = {
    pastel: "day",
    sparkle: "summer",
    christmas: "winter",
  };
  return eslestirme[temaId] || "day";
}

// Saf, yan etkisiz veri doğrulama, öğe bazlı temizlik ve eski kayıt geçiş yardımcısı (M-05 / Katman 1)
function veriyiNormalizeEt(cozulmus) {
  if (!_gecerliNesneMi(cozulmus)) {
    throw new Error("Geçersiz veri yapısı");
  }
  const kayitliAyarlar = _gecerliNesneMi(cozulmus.settings) ? cozulmus.settings : {};

  const gecerliSira = Array.isArray(kayitliAyarlar.tabOrder)
    ? kayitliAyarlar.tabOrder.filter((id) => VARSAYILAN_SEKME_SIRASI.includes(id))
    : [];
  VARSAYILAN_SEKME_SIRASI.forEach((id) => {
    if (!gecerliSira.includes(id)) gecerliSira.push(id);
  });

  // Özel alışveriş listeleri (bozuk öğe temizliği + eski defaultKey onarımı)
  const temizHamListeler = Array.isArray(cozulmus.shoppingLists)
    ? cozulmus.shoppingLists.filter(_gecerliNesneMi)
    : [];
  const rawLists =
    temizHamListeler.length > 0 ? temizHamListeler : varsayilanAlisverisListeleri();

  const varsayilanIdEslesme = {
    "sl-market": "market",
    "sl-books": "books",
    "sl-care": "care",
  };

  const shoppingLists = rawLists.map((l, idx) => {
    const listeId =
      typeof l.id === "string" && l.id.trim() ? l.id.trim() : `sl-fix-${idx + 1}`;
    const listeAd = typeof l.name === "string" ? l.name : "";
    let defaultKey = typeof l.defaultKey === "string" ? l.defaultKey : undefined;

    if (!defaultKey && varsayilanIdEslesme[listeId]) {
      const adayKey = varsayilanIdEslesme[listeId];
      const tumDillerdekiAdlar = LANGUAGES.map((d) =>
        t(d.code, `shopping.defaultLists.${adayKey}`).toLocaleLowerCase()
      );
      if (tumDillerdekiAdlar.includes(listeAd.trim().toLocaleLowerCase())) {
        defaultKey = adayKey;
      }
    }

    const temiz = {
      ...l,
      id: listeId,
      name: listeAd,
      icon: typeof l.icon === "string" && l.icon.trim() ? l.icon : "🛒",
      groceryMode:
        typeof l.groceryMode === "boolean" ? l.groceryMode : defaultKey === "market",
      grouped: Boolean(l.grouped),
      autoGroup: Boolean(l.autoGroup),
    };
    if (defaultKey) temiz.defaultKey = defaultKey;
    return temiz;
  });

  const gecerliDil = LANGUAGES.some((l) => l.code === kayitliAyarlar.language)
    ? kayitliAyarlar.language
    : detectBrowserLanguage();
  const dilLocale = (LANGUAGES.find((l) => l.code === gecerliDil) || LANGUAGES[0]).locale;

  const ilkListeId = shoppingLists[0].id;
  const rawShopping = Array.isArray(cozulmus.shopping)
    ? cozulmus.shopping.filter(_gecerliNesneMi)
    : [];
  const shopping = rawShopping.map((item, idx) => {
    const urunAdi = typeof item.name === "string" ? item.name : "";
    const temiz = {
      ...item,
      id: typeof item.id === "string" && item.id.trim() ? item.id.trim() : `s-fix-${idx + 1}`,
      name: urunAdi,
      listId: shoppingLists.some((l) => l.id === item.listId) ? item.listId : ilkListeId,
      category:
        typeof item.category === "string" && item.category.trim()
          ? item.category
          : detectShoppingCategory(urunAdi, dilLocale),
      qty: typeof item.qty === "string" ? item.qty : "",
      bought: Boolean(item.bought),
    };
    if (item.qtyVal !== undefined) {
      const gecerliMiktar = _guvenliPozitifSayi(item.qtyVal);
      if (gecerliMiktar !== null) {
        temiz.qtyVal = gecerliMiktar;
      } else {
        delete temiz.qtyVal;
      }
    }
    return temiz;
  });

  const rawTodos = Array.isArray(cozulmus.todos)
    ? cozulmus.todos.filter(_gecerliNesneMi)
    : [];
  const todos = rawTodos.map((todo, idx) => {
    const temiz = {
      ...todo,
      id: typeof todo.id === "string" && todo.id.trim() ? todo.id.trim() : `t-fix-${idx + 1}`,
      text: typeof todo.text === "string" ? todo.text : "",
      done: Boolean(todo.done),
    };
    if (temiz.date !== undefined) {
      if (typeof temiz.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(temiz.date)) {
        delete temiz.date;
      }
    }
    if (temiz.time !== undefined) {
      if (typeof temiz.time !== "string" || (temiz.time !== "" && !/^\d{2}:\d{2}$/.test(temiz.time))) {
        temiz.time = "";
      }
    }
    if (temiz.remindBefore !== undefined && temiz.remindBefore !== null) {
      const dk = _guvenliPozitifSayi(temiz.remindBefore);
      temiz.remindBefore = dk !== null ? dk : null;
    }
    if (temiz.color !== undefined && !GECERLI_GOREV_RENKLERI.includes(temiz.color)) {
      temiz.color = "";
    }
    return temiz;
  });

  const rawNotes = Array.isArray(cozulmus.notes)
    ? cozulmus.notes.filter(_gecerliNesneMi)
    : [];
  const notes = rawNotes.map((note, idx) => ({
    ...note,
    id: typeof note.id === "string" && note.id.trim() ? note.id.trim() : `n-fix-${idx + 1}`,
    title: typeof note.title === "string" ? note.title : "",
    body: typeof note.body === "string" ? note.body : "",
    color: GECERLI_NOT_RENKLERI.includes(note.color) ? note.color : "yellow",
    pinned: Boolean(note.pinned),
    updatedAt: typeof note.updatedAt === "string" ? note.updatedAt : "",
  }));

  return {
    todos,
    shoppingLists,
    shopping,
    notes,
    budget: butceVerisiniDogrula(cozulmus.budget),
    settings: {
      language: gecerliDil,
      currency: CURRENCIES.some((c) => c.code === kayitliAyarlar.currency)
        ? kayitliAyarlar.currency
        : dileGoreParaBirimi(gecerliDil),
      currencyManual: Boolean(kayitliAyarlar.currencyManual),
      theme: temayiNormalizeEt(kayitliAyarlar.theme),
      userName: typeof kayitliAyarlar.userName === "string" ? kayitliAyarlar.userName : "",
      avatar:
        typeof kayitliAyarlar.avatar === "string" && kayitliAyarlar.avatar.trim()
          ? kayitliAyarlar.avatar
          : "🦌",
      tabOrder: gecerliSira,
      autoSortTabs: Boolean(kayitliAyarlar.autoSortTabs),
      hideVaultTip: Boolean(kayitliAyarlar.hideVaultTip),
      fontSize: ["normal", "large", "xlarge"].includes(kayitliAyarlar.fontSize)
        ? kayitliAyarlar.fontSize
        : "normal",
      splashSound: kayitliAyarlar.splashSound !== false,
      privacyAcknowledged: Boolean(kayitliAyarlar.privacyAcknowledged),
      budgetLockEnabled: Boolean(kayitliAyarlar.budgetLockEnabled),
      budgetPinHash: typeof kayitliAyarlar.budgetPinHash === "string" ? kayitliAyarlar.budgetPinHash : "",
      budgetRecoveryQ: typeof kayitliAyarlar.budgetRecoveryQ === "string" ? kayitliAyarlar.budgetRecoveryQ : "",
      budgetRecoveryAHash: typeof kayitliAyarlar.budgetRecoveryAHash === "string" ? kayitliAyarlar.budgetRecoveryAHash : "",
    },
  };
}

// Eski kayıtlarla tam uyumlu veri yükleme
function verileriYukle() {
  try {
    const kayitli = localStorage.getItem(STORAGE_KEY);
    if (!kayitli) {
      return varsayilanVerilerOlustur();
    }
    return veriyiNormalizeEt(JSON.parse(kayitli));
  } catch (hata) {
    console.warn("Veriler okunamadı, varsayılanlar yüklendi:", hata);
    return varsayilanVerilerOlustur();
  }
}

function verileriKaydet(veri) {
  const gecerliDisVeri =
    _gecerliNesneMi(veri) &&
    Array.isArray(veri.todos) &&
    _gecerliNesneMi(veri.settings);
  const kaynak = gecerliDisVeri ? veri : (typeof state !== "undefined" ? state.data : null);
  if (!kaynak) return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(kaynak));
    depolamaUyarisiGosterildi = false;
  } catch (hata) {
    console.warn("Veriler kaydedilemedi:", hata);
    if (
      !depolamaUyarisiGosterildi &&
      (hata?.name === "QuotaExceededError" || hata?.code === 22)
    ) {
      depolamaUyarisiGosterildi = true;
      const lang =
        typeof aktifDil === "function" ? aktifDil() : (kaynak?.settings?.language || "tr");
      if (typeof pastelAlert === "function") {
        pastelAlert({
          title: typeof APP_BRAND_NAME !== "undefined" ? APP_BRAND_NAME : "NokoNotes",
          message: t(lang, "backup.storageQuotaError"),
        });
      }
    }
  }
}

// Ortak pano kopyalama yardımcısı (Notlar ve Alışveriş listesi aynı kaynaktan kullanır)
async function panoyaKopyala(metin) {
  try {
    await navigator.clipboard.writeText(metin);
    return true;
  } catch (_) {
    const ta = document.createElement("textarea");
    ta.value = metin;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch (_) {}
    ta.remove();
    return true;
  }
}

// Ortak dosya indirme / yerel paylaşım yardımcısı (JSON & CSV tek kaynaktan — B-03)
async function dosyaIndirVeyaPaylas({ fileName, content, mimeType }) {
  const cap = typeof window !== "undefined" ? window.Capacitor : null;
  if (cap?.isNativePlatform?.() && cap.Plugins?.Filesystem && cap.Plugins?.Share) {
    try {
      const yazilan = await cap.Plugins.Filesystem.writeFile({
        path: fileName,
        data: content,
        directory: "CACHE",
        encoding: "utf8",
      });
      await cap.Plugins.Share.share({
        title: fileName,
        url: yazilan.uri,
      });
      return;
    } catch (err) {
      console.warn("Yerel dosya paylaşımı iptal edildi veya hata verdi:", err);
    }
  }

  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
