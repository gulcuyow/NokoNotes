// NokoNotes — Merkezi "NokoNotes Plus" Özellik Kapısı & Ödeme Adaptör Katmanı (M-17 / SOLID)
// Arayüz ve iş mantığı asla doğrudan Google Play / App Store eklentisine bağımlı olmaz;
// yalnızca bu tek merkezî katmana sorar.

// Mağaza ilk çıkış ("v1.0 Sade Ücretsiz") anahtarı:
// true  -> Plus temaları, Bütçe Kilidi, Takvim Hatırlatma ve 4+ Alışveriş Listesi görünür (test & v1.1)
// false -> Tüm Plus rozetleri/kilitleri/test modu gizlenir, yalnızca ücretsiz özellikler görünür (v1.0 mağaza)
const PLUS_ENABLED = false;

const PLUS_STORAGE_KEY = "nokonotes_plus_test_v1";

const FEATURE_CATALOG = {
  budget_lock: { id: "budget_lock", tier: "plus", icon: "🔒" },
  plus_themes: { id: "plus_themes", tier: "plus", icon: "🎨" },
  calendar_reminders: { id: "calendar_reminders", tier: "plus", icon: "🔔" },
  unlimited_lists: { id: "unlimited_lists", tier: "plus", icon: "🛒" },
};

const FREE_LIMITS = {
  shoppingLists: 3, // Market, Kitap, Bakım (isim/ikon değiştirilebilir); 4. ve sonrası Plus
  savingsJars: Infinity,
  customCategories: Infinity,
};

// Ödeme adaptörü sözleşmesi (test döneminde yerel önizleme; mağaza yayını sırasında Google Play / Apple adaptörü takılır)
const localPreviewBillingAdapter = {
  name: "local-preview",
  isEntitled() {
    try {
      return localStorage.getItem(PLUS_STORAGE_KEY) === "1";
    } catch (_) {
      return false;
    }
  },
  async purchasePlus() {
    try {
      localStorage.setItem(PLUS_STORAGE_KEY, "1");
    } catch (_) {}
    return true;
  },
  async revokePreview() {
    try {
      localStorage.removeItem(PLUS_STORAGE_KEY);
    } catch (_) {}
    return true;
  },
  async restorePurchases() {
    return this.isEntitled();
  },
};

let activeBillingAdapter = localPreviewBillingAdapter;

function setBillingAdapter(adapter) {
  if (adapter && typeof adapter.isEntitled === "function") {
    activeBillingAdapter = adapter;
  }
}

function isPlusSystemEnabled() {
  if (typeof window !== "undefined" && typeof window.__NOKONOTES_PLUS_ENABLED__ === "boolean") {
    return window.__NOKONOTES_PLUS_ENABLED__;
  }
  return PLUS_ENABLED;
}

function isPlusActive() {
  if (!isPlusSystemEnabled()) return false;
  return Boolean(activeBillingAdapter && activeBillingAdapter.isEntitled());
}

function isFeatureUnlocked(featureId) {
  const entry = FEATURE_CATALOG[featureId];
  if (!entry || entry.tier === "free") return true;
  if (!isPlusSystemEnabled()) return false;
  return isPlusActive();
}

function isThemeUnlocked(temaId) {
  if (typeof temaMetaBul === "function") {
    const meta = temaMetaBul(temaId);
    if (!meta || meta.tier !== "plus") return true;
    if (!isPlusSystemEnabled()) return false;
    return isPlusActive();
  }
  return true;
}

function getFeatureLimit(limitKey) {
  if (!isPlusSystemEnabled()) return FREE_LIMITS[limitKey] ?? Infinity;
  if (isPlusActive()) return Infinity;
  return FREE_LIMITS[limitKey] ?? Infinity;
}

function canAddMore(limitKey, currentCount) {
  return currentCount < getFeatureLimit(limitKey);
}
