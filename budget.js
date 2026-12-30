/* ==========================================================================
   Listele Beni — Bütçe, Taksit, Gelir-Gider & Evrensel Birikim Kumbarası
   Tarih seçimi, işlem düzenleme, akıllı sabit gider penceresi ve çift sayımsız kart.
   ========================================================================== */

// 9 Evrensel Ana Gider Kategorisi (Sade & İlk Bakışta Net)
const EXPENSE_CATEGORIES = [
  { id: "market",        icon: "🛒", color: "#21855e" },
  { id: "dining",        icon: "🍽️", color: "#e07a3d" },
  { id: "bills",         icon: "🧾", color: "#3d7ea6" },
  { id: "subscriptions", icon: "🔁", color: "#5c6bc0" },
  { id: "transport",     icon: "🚌", color: "#4e8098" },
  { id: "clothing",      icon: "🛍️", color: "#b55d9c" },
  { id: "health",        icon: "🩺", color: "#d64550" },
  { id: "savings",       icon: "🏦", color: "#c9971a" },
  { id: "other",         icon: "📦", color: "#8c8279" },
];

// İsteğe bağlı (+ Yeni içinden tek tıkla eklenebilir) popüler gider kategorileri
const OPTIONAL_EXPENSE_CATEGORIES = [
  { id: "coffee",        icon: "☕", color: "#9c6644" },
  { id: "books",         icon: "📚", color: "#6c4ec4" },
  { id: "sports",        icon: "🏃", color: "#2a9d8f" },
  { id: "pets",          icon: "🐾", color: "#c97b36" },
  { id: "entertainment", icon: "🎵", color: "#d6528f" },
  { id: "home",          icon: "🏠", color: "#7f8c46" },
];

const VAULT_UNITS = ["₺", "$", "€", "£", "¥", "gr"];
const VAULT_ICONS = ["🛡️", "✨", "✈️", "🩺", "🏠", "🪙", "🎓", "🚗"];
const CAT_EXPENSE_ICONS = ["🏷️", "☕", "📚", "🏃", "🐾", "🎵", "🏠", "🎁"];
const CAT_INCOME_ICONS = ["✨", "💼", "🎓", "🎨", "🏋️", "🏠", "📈", "🎁"];

const INCOME_CATEGORIES = [
  { id: "salary",     icon: "💰", color: "#21855e" },
  { id: "work",       icon: "💼", color: "#3b82c4" },
  { id: "extra",      icon: "⚡", color: "#d99b1e" },
  { id: "family",     icon: "🎁", color: "#d6528f" },
  { id: "investment", icon: "📈", color: "#6c4ec4" },
  { id: "carryover",  icon: "↪️", color: "#2a9d8f" },
  { id: "other_in",   icon: "📦", color: "#8c8279" },
];

const INSTALLMENT_OPTIONS = [1, 2, 3, 4, 6, 9, 12];

const budgetUI = {
  selectedMonthKey: null,
  collapsedYears: {},
  txType: "expense",
  selectedCategory: "market",
  paymentMethod: "cash",
  installments: 1,
  activeView: "expenseChart",
  listFilter: "all",
  editingVaultId: null,
  vaultDraftBalance: 0,
  selectedVaultIcon: "✨",
  selectedCatIcon: "🏷️",
  vaultTipType: null,           // null | "increased" | "decreased"
  editingTxId: null,
  editTxPayMethod: "cash",
  lastAddedSig: null,
  lastMonthSyncedDate: null,
};

// ==================== TARİH VE FORMAT YARDIMCILARI ====================

function bugunISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function simdikiAyAnahtari() {
  return bugunISO().slice(0, 7);
}

function ayIciVarsayilanTarih(monthKey) {
  if (monthKey === simdikiAyAnahtari()) return bugunISO();
  return `${monthKey}-01`;
}

function tarihEtiketi(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate || "";
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(aktifLocale(), {
    day: "numeric",
    month: "short",
  });
}

function ayEkle(monthKey, delta) {
  const [y, m] = monthKey.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function ayEtiketi(monthKey, kisa = false) {
  const [y, m] = monthKey.split("-").map(Number);
  const d = new Date(y, m - 1, 1);
  return d.toLocaleDateString(aktifLocale(), {
    month: kisa ? "short" : "long",
    year: "numeric",
  });
}

function sadeceAyAdi(monthKey) {
  const [y, m] = monthKey.split("-").map(Number);
  const d = new Date(y, m - 1, 1);
  return d.toLocaleDateString(aktifLocale(), { month: "long" });
}

function birimliTutarFormatla(tutar, sembol) {
  const lang = aktifDil();
  const negatif = Number(tutar) < 0;
  const mutlak = Math.abs(Number(tutar) || 0);
  const kurussuz = sembol === "¥";
  const ondalik = kurussuz ? 0 : (mutlak % 1 === 0 ? 0 : 2);
  const sayi = mutlak.toLocaleString(aktifLocale(), {
    minimumFractionDigits: ondalik,
    maximumFractionDigits: ondalik,
  });
  const isaret = negatif ? "-" : "";

  // USD, GBP, JPY sembolleri her zaman başta; EUR İngilizce'de başta, Avrupa/TR dillerinde sonda
  if (sembol === "$" || sembol === "£" || sembol === "¥") {
    return `${isaret}${sembol}${sayi}`;
  }
  if (sembol === "€" && (lang === "en" || lang === "en-GB")) {
    return `${isaret}${sembol}${sayi}`;
  }
  return `${isaret}${sayi} ${sembol}`;
}

function paraFormatla(tutar) {
  return birimliTutarFormatla(tutar, aktifParaBirimi().symbol);
}

function sayiFormatla(tutar) {
  const val = Number(tutar) || 0;
  const ondalik = val % 1 === 0 ? 0 : 2;
  return val.toLocaleString(aktifLocale(), {
    minimumFractionDigits: ondalik,
    maximumFractionDigits: ondalik,
  });
}

function varsayilanKumbaralar() {
  return [
    { id: "sv-emergency", defaultKey: "emergency", icon: "🛡️", label: "Acil Durum", unit: null, amount: 0 },
    { id: "sv-general",   defaultKey: "general",   icon: "✨", label: "Genel Birikim", unit: null, amount: 0 },
  ];
}

function kumbaraIkonu(item) {
  if (item.icon) return item.icon;
  if (item.defaultKey === "emergency") return "🛡️";
  if (item.defaultKey === "gold") return "🪙";
  if (item.defaultKey === "usd" || item.defaultKey === "eur") return "💱";
  return "✨";
}

function kumbaraGorunenAdi(item) {
  if (item.defaultKey) {
    return t(aktifDil(), `budget.defaultVaults.${item.defaultKey}`);
  }
  return item.label;
}

function kumbaraBirimi(item) {
  return item.unit ? item.unit : aktifParaBirimi().symbol;
}

function varsayilanButceVerisi() {
  const buAy = simdikiAyAnahtari();
  const gelecekAy = ayEkle(buAy, 1);
  const sonrakiAy = ayEkle(buAy, 2);

  return {
    months: {
      [buAy]: { limit: 0, cardPaid: 0, savedOut: 0 },
      [gelecekAy]: { limit: 0, cardPaid: 0, savedOut: 0 },
      [sonrakiAy]: { limit: 0, cardPaid: 0, savedOut: 0 },
    },
    transactions: [],
    customCategories: [],
    savings: varsayilanKumbaralar(),
  };
}

function _butceGecerliNesneMi(val) {
  return Boolean(val && typeof val === "object" && !Array.isArray(val));
}

function _guvenliButceSayisi(val, varsayilan = 0) {
  if (
    val === null ||
    val === undefined ||
    typeof val === "boolean" ||
    (typeof val === "string" && !val.trim())
  ) {
    return varsayilan;
  }
  const n = Number(val);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : varsayilan;
}

function butceVerisiniDogrula(raw) {
  if (!_butceGecerliNesneMi(raw)) {
    return varsayilanButceVerisi();
  }
  const months = {};
  if (_butceGecerliNesneMi(raw.months)) {
    Object.entries(raw.months).forEach(([mk, val]) => {
      if (!/^\d{4}-\d{2}$/.test(mk) || !_butceGecerliNesneMi(val)) return;
      months[mk] = {
        ...val,
        limit: _guvenliButceSayisi(val.limit, 0),
        cardPaid: _guvenliButceSayisi(val.cardPaid, 0),
        savedOut: _guvenliButceSayisi(val.savedOut, 0),
      };
    });
  }
  const buAy = simdikiAyAnahtari();
  if (Object.keys(months).length === 0) {
    months[buAy] = { limit: 0, cardPaid: 0, savedOut: 0 };
    months[ayEkle(buAy, 1)] = { limit: 0, cardPaid: 0, savedOut: 0 };
  }

  let savings = Array.isArray(raw.savings)
    ? raw.savings.filter(_butceGecerliNesneMi)
    : varsayilanKumbaralar();
  const eskiBosKumbaralarMi =
    savings.length === 4 &&
    savings.every((s) => /^sv-[1-4]$/.test(s.id) && (Number(s.amount) || 0) === 0);
  if (eskiBosKumbaralarMi) {
    savings = varsayilanKumbaralar();
  } else {
    const eskiEtiketEslesme = {
      "sv-1": { key: "cash", names: ["nakit birikim", "cash savings", "bargeld", "espèces", "efectivo", "現金貯金"] },
      "sv-2": { key: "usd",  names: ["dolar", "usd", "us-dollar", "dollar", "dólares", "米ドル"] },
      "sv-3": { key: "eur",  names: ["euro", "euros", "ユーロ"] },
      "sv-4": { key: "gold", names: ["altın", "gold", "or", "oro", "ゴールド"] },
    };
    savings = savings.map((s, idx) => {
      let item = s;
      if (!item.defaultKey && eskiEtiketEslesme[item.id]) {
        const info = eskiEtiketEslesme[item.id];
        const hamAd = (item.label || "").trim();
        if (
          info.names.includes(hamAd.toLowerCase()) ||
          info.names.includes(hamAd.toLocaleLowerCase("tr-TR"))
        ) {
          item = { ...item, defaultKey: info.key };
        }
      }
      // Eski sürümden kalma boş varsayılan kumbaralarda sabit "₺" kaldıysa aktif para birimine bağla (unit: null)
      if (
        (item.defaultKey === "emergency" || item.defaultKey === "general" || item.defaultKey === "cash") &&
        (Number(item.amount) || 0) === 0 &&
        ["₺", "$", "€", "£", "¥"].includes(item.unit)
      ) {
        item = { ...item, unit: null };
      }
      return {
        ...item,
        id: typeof item.id === "string" && item.id.trim() ? item.id.trim() : `sv-fix-${idx + 1}`,
        label: typeof item.label === "string" ? item.label : "",
        amount: _guvenliButceSayisi(item.amount, 0),
      };
    });
  }

  const transactions = Array.isArray(raw.transactions)
    ? raw.transactions
        .filter((tx) => {
          if (!_butceGecerliNesneMi(tx)) return false;
          if (typeof tx.monthKey !== "string" || !/^\d{4}-\d{2}$/.test(tx.monthKey)) return false;
          if (
            tx.amount === null ||
            tx.amount === undefined ||
            typeof tx.amount === "boolean" ||
            (typeof tx.amount === "string" && !tx.amount.trim())
          ) {
            return false;
          }
          const tutar = Number(tx.amount);
          return Number.isFinite(tutar) && tutar >= 0;
        })
        .map((tx, idx) => {
          const tur = tx.type === "income" ? "income" : "expense";
          return {
            ...tx,
            id: typeof tx.id === "string" && tx.id.trim() ? tx.id.trim() : `tx-fix-${idx + 1}`,
            type: tur,
            amount: _guvenliButceSayisi(tx.amount, 0),
            category:
              typeof tx.category === "string" && tx.category.trim()
                ? tx.category
                : (tur === "income" ? "other_in" : "other"),
            note: typeof tx.note === "string" ? tx.note : "",
            payment: tur === "income" ? "cash" : (tx.payment === "card" ? "card" : "cash"),
            recurring: tur === "expense" ? Boolean(tx.recurring) : false,
          };
        })
    : [];

  const customCategories = Array.isArray(raw.customCategories)
    ? raw.customCategories
        .filter(
          (c) =>
            _butceGecerliNesneMi(c) &&
            typeof c.id === "string" &&
            c.id.trim() &&
            (c.type === "income" || c.type === "expense")
        )
        .map((c) => {
          const temiz = {
            ...c,
            id: c.id.trim(),
            icon: typeof c.icon === "string" && c.icon.trim() ? c.icon : "🏷️",
          };
          if (!c.presetKey) {
            temiz.name = typeof c.name === "string" ? c.name : "";
          }
          return temiz;
        })
    : [];

  return {
    months,
    transactions,
    customCategories,
    savings,
  };
}

function ayiGarantile(monthKey) {
  if (!state.data.budget.months[monthKey]) {
    state.data.budget.months[monthKey] = { limit: 0, cardPaid: 0, savedOut: 0 };
  }
  return state.data.budget.months[monthKey];
}

// ==================== KATEGORİ YARDIMCILARI ====================

function tumKategoriler(type) {
  const hazir = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const ozel = state.data.budget.customCategories.filter((c) => c.type === type);
  return [...hazir, ...ozel];
}

function kategoriBilgisi(catId, type) {
  const liste = tumKategoriler(type);
  let found = liste.find((c) => c.id === catId);
  if (!found && type === "expense") {
    found = OPTIONAL_EXPENSE_CATEGORIES.find((c) => c.id === catId);
  }
  if (found) {
    return {
      id: found.id,
      icon: found.icon || "🏷️",
      color: found.color || "#7c736a",
      name: found.custom && !found.presetKey
        ? found.name
        : t(aktifDil(), `budget.categories.${found.presetKey || found.id}`),
    };
  }
  return {
    id: catId,
    icon: "📦",
    color: "#8c8279",
    name: t(aktifDil(), type === "income" ? "budget.categories.other_in" : "budget.categories.other"),
  };
}

// ==================== AY ÖZETİ MATEMATİĞİ ====================

function hesaplaAyOzeti(monthKey) {
  const meta = state.data.budget.months[monthKey] || { limit: 0, cardPaid: 0, savedOut: 0 };
  const txList = state.data.budget.transactions.filter((tx) => tx.monthKey === monthKey);

  let totalIncome = 0;
  let totalExpense = 0;
  let cashExpense = 0;
  let cardExpense = 0;

  txList.forEach((tx) => {
    const amt = Number(tx.amount) || 0;
    if (tx.type === "income") {
      totalIncome += amt;
    } else {
      totalExpense += amt;
      if (tx.payment === "card") cardExpense += amt;
      else cashExpense += amt;
    }
  });

  const cardPaid = Math.min(Number(meta.cardPaid) || 0, cardExpense);
  const cardDue = Math.max(0, cardExpense - cardPaid);
  const carriedOut = Number(meta.savedOut) || 0;
  const netBalance = totalIncome - totalExpense;
  // Seçenek A: Kalan bakiye yalnızca gerçekten cepten çıkanları (Nakit + Ödenmiş Kart + Aktarılan) düşer.
  // Ödenmemiş kredi kartı harcamaları/taksitleri "Ödenecek Kart" kutusunda bekler, "Kartı Öde" deyince düşer!
  const cashInHand = totalIncome - cashExpense - cardPaid - carriedOut;
  const remainingBalance = cashInHand;

  const limit = Number(meta.limit) || 0;
  const limitPct = limit > 0 ? Math.round((totalExpense / limit) * 100) : 0;

  return {
    txList,
    totalIncome,
    totalExpense,
    cashExpense,
    cardExpense,
    cardPaid,
    cardDue,
    carriedOut,
    netBalance,
    remainingBalance,
    cashInHand,
    limit,
    limitPct,
  };
}

function limitRenkSinifi(pct) {
  if (pct > 130) return "level-critical";
  if (pct > 100) return "level-over";
  if (pct >= 90) return "level-high";
  if (pct >= 70) return "level-warn";
  return "level-safe";
}

// ==================== ANA ÇİZİM (RENDER) ====================

function butceKilitDurumunuUygula() {
  const lockScreen = document.getElementById("budget-lock-screen");
  const unlockedWrap = document.getElementById("budget-unlocked-content");
  const lockNowBtn = document.getElementById("budget-lock-now-btn");
  const plusSistemiAcik = typeof isPlusSystemEnabled !== "function" || isPlusSystemEnabled();
  const kilitKurulu = Boolean(
    plusSistemiAcik && state.data.settings.budgetLockEnabled && state.data.settings.budgetPinHash
  );
  const kilitli =
    plusSistemiAcik &&
    typeof butceKilitliMi === "function" &&
    butceKilitliMi(state.data.settings);

  if (lockNowBtn) {
    lockNowBtn.hidden = !kilitKurulu;
  }
  if (lockScreen) {
    lockScreen.hidden = !kilitli;
  }
  if (unlockedWrap) {
    unlockedWrap.hidden = kilitli;
  }

  if (kilitli) {
    if (state.activeTab === "budget" && typeof searchBox !== "undefined" && searchBox) {
      searchBox.hidden = true;
    }
  }
  return kilitli;
}

function butceEkraniniCiz() {
  if (butceKilitDurumunuUygula()) return;

  const monthsView = document.getElementById("budget-months-view");
  const detailView = document.getElementById("budget-detail-view");
  if (!monthsView || !detailView) return;

  // Bütçede sadece bir ayın içindeyken üst arama kutusunu göster
  if (state.activeTab === "budget") {
    searchBox.hidden = !budgetUI.selectedMonthKey;
  }

  if (!budgetUI.selectedMonthKey) {
    monthsView.hidden = false;
    detailView.hidden = true;
    kumbarayiCiz();
    yillariVeAylariCiz();
  } else {
    monthsView.hidden = true;
    detailView.hidden = false;
    ayDetayiniCiz(budgetUI.selectedMonthKey);
  }
}

function kumbarayiCiz() {
  const grid = document.getElementById("vault-grid");
  const emptyEl = document.getElementById("vault-empty");
  const savings = state.data.budget.savings || [];

  grid.innerHTML = "";
  emptyEl.hidden = savings.length > 0;

  savings.forEach((item) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "vault-chip";

    const topRow = document.createElement("div");
    topRow.className = "vault-chip-top";

    const label = document.createElement("span");
    label.className = "vault-chip-label";
    label.textContent = `${kumbaraIkonu(item)} ${kumbaraGorunenAdi(item)}`;

    const editHint = document.createElement("span");
    editHint.className = "vault-chip-edit";
    editHint.textContent = "±";

    topRow.append(label, editHint);

    const value = document.createElement("strong");
    value.className = "vault-chip-val";
    value.textContent = birimliTutarFormatla(item.amount, kumbaraBirimi(item));

    chip.append(topRow, value);
    chip.addEventListener("click", () => kumbaraPenceresiniAc(item));
    grid.appendChild(chip);
  });

  // Yukarıdan kayan hatırlatma kartı (kullanıcı "Bir daha gösterme" demediyse ve ✕ basana kadar kalır)
  const tipBanner = document.getElementById("vault-tip-banner");
  const tipText = document.getElementById("vault-tip-text");
  if (budgetUI.vaultTipType && !state.data.settings.hideVaultTip) {
    tipBanner.hidden = false;
    tipText.textContent = t(
      aktifDil(),
      budgetUI.vaultTipType === "increased"
        ? "budget.vaultTipIncreased"
        : "budget.vaultTipDecreased"
    );
  } else {
    tipBanner.hidden = true;
  }
}

function yillariVeAylariCiz() {
  const lang = aktifDil();
  const container = document.getElementById("budget-years-list");
  container.innerHTML = "";

  const monthKeys = Object.keys(state.data.budget.months).sort();
  const byYear = {};
  monthKeys.forEach((mk) => {
    const year = mk.slice(0, 4);
    if (!byYear[year]) byYear[year] = [];
    byYear[year].push(mk);
  });

  const years = Object.keys(byYear).sort((a, b) => Number(b) - Number(a));
  const currentYear = String(new Date().getFullYear());
  const currentMonthKey = simdikiAyAnahtari();

  years.forEach((year) => {
    const yMonths = byYear[year];
    let yIncome = 0;
    let yExpense = 0;
    let yRemaining = 0;
    yMonths.forEach((mk) => {
      const s = hesaplaAyOzeti(mk);
      yIncome += s.totalIncome;
      yExpense += s.totalExpense;
      yRemaining += s.remainingBalance;
    });

    if (budgetUI.collapsedYears[year] === undefined) {
      budgetUI.collapsedYears[year] = Number(year) < Number(currentYear);
    }
    const isCollapsed = Boolean(budgetUI.collapsedYears[year]);

    const yearBlock = document.createElement("div");
    yearBlock.className = "year-block";

    const yearHeader = document.createElement("button");
    yearHeader.type = "button";
    yearHeader.className = "year-header";

    const left = document.createElement("div");
    left.className = "year-header-left";
    left.textContent = `${isCollapsed ? "▸" : "▾"} ${year}`;

    const right = document.createElement("div");
    right.className = "year-header-summary";
    right.textContent =
      yIncome === 0 && yExpense === 0
        ? `${yMonths.length}`
        : `${yRemaining >= 0 ? "+" : ""}${paraFormatla(yRemaining)}`;
    if (yRemaining < 0) right.classList.add("is-negative");

    yearHeader.append(left, right);
    yearHeader.addEventListener("click", () => {
      budgetUI.collapsedYears[year] = !isCollapsed;
      yillariVeAylariCiz();
    });

    yearBlock.appendChild(yearHeader);

    if (!isCollapsed) {
      const listDiv = document.createElement("div");
      listDiv.className = "months-stack";

      yMonths.forEach((mk) => {
        const s = hesaplaAyOzeti(mk);
        const card = document.createElement("button");
        card.type = "button";
        card.className = `month-card ${mk === currentMonthKey ? "is-current-month" : ""}`;

        const topRow = document.createElement("div");
        topRow.className = "month-card-top";

        const title = document.createElement("span");
        title.className = "month-card-name";
        title.textContent = `📅 ${sadeceAyAdi(mk)}`;

        const bal = document.createElement("span");
        bal.className = `month-card-net ${s.remainingBalance < 0 ? "is-negative" : s.remainingBalance > 0 ? "is-positive" : ""}`;
        bal.textContent =
          s.txList.length === 0
            ? t(lang, "budget.noRecordsYet")
            : `${s.remainingBalance > 0 ? "+" : ""}${paraFormatla(s.remainingBalance)}`;

        topRow.append(title, bal);
        card.appendChild(topRow);

        if (s.txList.length > 0) {
          const metaRow = document.createElement("div");
          metaRow.className = "month-card-meta";
          const kartParcasi = s.cardDue > 0 ? ` · 💳 ${paraFormatla(s.cardDue)}` : "";
          metaRow.textContent = `${t(lang, "budget.income")}: ${paraFormatla(s.totalIncome)} · ${t(lang, "budget.expense")}: ${paraFormatla(s.totalExpense)}${kartParcasi}`;
          card.appendChild(metaRow);
        }

        if (s.limit > 0) {
          const track = document.createElement("div");
          track.className = "budget-bar-track is-mini";
          const fill = document.createElement("div");
          fill.className = `budget-bar-fill ${limitRenkSinifi(s.limitPct)}`;
          fill.style.width = `${Math.min(s.limitPct, 100)}%`;
          track.appendChild(fill);
          card.appendChild(track);
        }

        card.addEventListener("click", () => {
          budgetUI.selectedMonthKey = mk;
          budgetUI.lastMonthSyncedDate = null;
          state.searchQuery = "";
          searchInput.value = "";
          ekraniGuncelle();
        });

        listDiv.appendChild(card);
      });

      yearBlock.appendChild(listDiv);
    }

    container.appendChild(yearBlock);
  });
}

function ayDetayiniCiz(monthKey) {
  const lang = aktifDil();
  const s = hesaplaAyOzeti(monthKey);

  document.getElementById("budget-detail-title").textContent = ayEtiketi(monthKey);

  // Ay değiştiğinde tarih kutusunu o ayın varsayılan gününe ayarla
  const dateInput = document.getElementById("tx-date-input");
  if (budgetUI.lastMonthSyncedDate !== monthKey) {
    dateInput.value = ayIciVarsayilanTarih(monthKey);
    budgetUI.lastMonthSyncedDate = monthKey;
  }

  document.getElementById("summary-income-val").textContent = paraFormatla(s.totalIncome);
  document.getElementById("summary-expense-val").textContent = paraFormatla(s.totalExpense);

  const balEl = document.getElementById("summary-balance-val");
  const balLabel = document.getElementById("summary-balance-label");
  balEl.textContent = `${s.remainingBalance > 0 ? "+" : ""}${paraFormatla(s.remainingBalance)}`;
  balEl.className = `kpi-val ${s.remainingBalance < 0 ? "is-negative" : s.remainingBalance > 0 ? "is-positive" : ""}`;
  balLabel.textContent = s.remainingBalance < 0 ? t(lang, "budget.deficit") : t(lang, "budget.balance");

  const limitBtn = document.getElementById("budget-limit-btn");
  const limitBarWrap = document.getElementById("budget-limit-bar-wrap");
  const limitFill = document.getElementById("budget-limit-fill");
  const limitPctEl = document.getElementById("budget-limit-pct");

  if (s.limit > 0) {
    limitBtn.textContent = `${paraFormatla(s.limit)} ✎`;
    limitBarWrap.hidden = false;
    const renkSinifi = limitRenkSinifi(s.limitPct);
    limitFill.className = `budget-bar-fill ${renkSinifi}`;
    limitFill.style.width = `${Math.min(s.limitPct, 100)}%`;

    const pctMetin = yuzdeFormatla(lang, s.limitPct);
    if (s.totalExpense > s.limit) {
      const asim = paraFormatla(s.totalExpense - s.limit);
      limitPctEl.textContent = `${pctMetin} · ${t(lang, "budget.limitOverText", { amount: asim })}`;
      limitPctEl.className = `limit-pct ${renkSinifi}`;
    } else {
      limitPctEl.textContent = pctMetin;
      limitPctEl.className = `limit-pct ${renkSinifi}`;
    }
  } else {
    limitBtn.textContent = `+ ${t(lang, "budget.limitUnset")}`;
    limitBarWrap.hidden = true;
  }

  const cashHandEl = document.getElementById("cash-in-hand-val");
  cashHandEl.textContent = paraFormatla(s.cashInHand);
  cashHandEl.className = `wallet-val ${s.cashInHand < 0 ? "is-negative" : ""}`;

  const cardDueEl = document.getElementById("card-due-val");
  const cardSubEl = document.getElementById("card-total-sub");
  const payCardBtn = document.getElementById("pay-card-btn");
  const resetCardBtn = document.getElementById("reset-card-paid-btn");

  if (s.cardExpense === 0) {
    cardDueEl.textContent = paraFormatla(0);
    cardDueEl.className = "wallet-val";
    if (cardSubEl) cardSubEl.hidden = true;
    payCardBtn.hidden = true;
    resetCardBtn.hidden = true;
  } else if (s.cardDue === 0) {
    cardDueEl.textContent = t(lang, "budget.cardPaidBadge");
    cardDueEl.className = "wallet-val is-positive";
    if (cardSubEl) {
      cardSubEl.hidden = false;
      cardSubEl.textContent = t(lang, "budget.cardMonthTotal", { total: paraFormatla(s.cardExpense) });
    }
    payCardBtn.hidden = true;
    resetCardBtn.hidden = false;
  } else {
    cardDueEl.textContent = paraFormatla(s.cardDue);
    cardDueEl.className = "wallet-val is-card-due";
    if (cardSubEl) {
      cardSubEl.hidden = false;
      cardSubEl.textContent = s.cardPaid > 0
        ? t(lang, "budget.cardMonthTotalPaid", {
            total: paraFormatla(s.cardExpense),
            paid: paraFormatla(s.cardPaid),
          })
        : t(lang, "budget.cardMonthTotal", { total: paraFormatla(s.cardExpense) });
    }
    payCardBtn.hidden = false;
    resetCardBtn.hidden = s.cardPaid === 0;
  }

  document.getElementById("surplus-actions-bar").hidden = s.cashInHand <= 0;

  girisFormunuCiz();
  butceNotOnerileriniGuncelle(false);

  const prevKey = ayEkle(monthKey, -1);
  const prevRecurring = state.data.budget.transactions.filter(
    (tx) => tx.monthKey === prevKey && tx.type === "expense" && tx.recurring
  );
  const copyBtn = document.getElementById("copy-recurring-btn");
  if (prevRecurring.length > 0) {
    copyBtn.hidden = false;
    copyBtn.textContent = t(lang, "budget.copyRecurringBtn", { count: prevRecurring.length });
  } else {
    copyBtn.hidden = true;
  }

  // Bütçe içi arama filtresi
  const arama = kucukHarf(state.searchQuery);
  const arananListe = arama
    ? s.txList.filter((tx) => {
        const info = kategoriBilgisi(tx.category, tx.type);
        return (
          kucukHarf(tx.note).includes(arama) ||
          kucukHarf(info.name).includes(arama) ||
          String(tx.amount).includes(arama)
        );
      })
    : s.txList;

  document.querySelectorAll("[data-budget-view]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.budgetView === budgetUI.activeView);
  });

  const chartWrap = document.getElementById("budget-chart-wrap");
  const listWrap = document.getElementById("budget-tx-list-wrap");

  if (budgetUI.activeView === "list") {
    chartWrap.hidden = true;
    listWrap.hidden = false;
    islemleriCiz(arananListe);
  } else {
    chartWrap.hidden = false;
    listWrap.hidden = true;
    grafigiCiz(arananListe, budgetUI.activeView === "incomeChart" ? "income" : "expense");
  }
}

function girisFormunuCiz() {
  const lang = aktifDil();
  const isExpense = budgetUI.txType === "expense";

  document.querySelectorAll("[data-tx-type]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.txType === budgetUI.txType);
  });

  const amountInput = document.getElementById("tx-amount-input");
  amountInput.placeholder = t(lang, "budget.amountPlaceholder", {
    currency: aktifParaBirimi().symbol,
  });

  const noteInput = document.getElementById("tx-note-input");
  noteInput.placeholder = t(
    lang,
    isExpense ? "budget.notePlaceholder" : "budget.incomeNotePlaceholder"
  );

  const cats = tumKategoriler(budgetUI.txType);
  if (!cats.some((c) => c.id === budgetUI.selectedCategory)) {
    budgetUI.selectedCategory = cats[0].id;
  }

  const catSelect = document.getElementById("tx-category-select");
  if (catSelect) {
    catSelect.innerHTML = "";
    cats.forEach((cat) => {
      const info = kategoriBilgisi(cat.id, budgetUI.txType);
      const opt = document.createElement("option");
      opt.value = cat.id;
      opt.textContent = `${info.icon} ${info.name}`;
      catSelect.appendChild(opt);
    });
    catSelect.value = budgetUI.selectedCategory;
  }

  const expenseOnlyWrap = document.getElementById("tx-expense-only");
  expenseOnlyWrap.hidden = !isExpense;

  if (isExpense) {
    document.querySelectorAll("[data-pay-method]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.payMethod === budgetUI.paymentMethod);
    });

    const instWrap = document.getElementById("tx-installment-wrap");
    instWrap.hidden = budgetUI.paymentMethod !== "card";

    if (budgetUI.paymentMethod === "card") {
      const instRow = document.getElementById("tx-installment-row");
      instRow.innerHTML = "";
      INSTALLMENT_OPTIONS.forEach((n) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `inst-pill ${budgetUI.installments === n ? "is-selected" : ""}`;
        btn.textContent =
          n === 1 ? t(lang, "budget.singleShot") : `${n} ${t(lang, "budget.installmentSuffix")}`;
        btn.addEventListener("click", () => {
          budgetUI.installments = n;
          girisFormunuCiz();
        });
        instRow.appendChild(btn);
      });
      taksitOnizlemeyiGuncelle();
    }

    const vaultWrap = document.getElementById("tx-vault-link-wrap");
    const isSavingsCat = budgetUI.selectedCategory === "savings";
    vaultWrap.hidden = !isSavingsCat;

    if (isSavingsCat) {
      kumbaraSeciciSatiriniGuncelle();
    }
  }
}

function kumbaraSeciciSatiriniGuncelle() {
  const lang = aktifDil();
  const select = document.getElementById("tx-vault-select");
  const prevVal = select.value;

  select.innerHTML = "";
  const noneOpt = document.createElement("option");
  noneOpt.value = "";
  noneOpt.textContent = t(lang, "budget.vaultSelectNone");
  select.appendChild(noneOpt);

  (state.data.budget.savings || []).forEach((sv) => {
    const opt = document.createElement("option");
    opt.value = sv.id;
    opt.textContent = `${kumbaraGorunenAdi(sv)} (${kumbaraBirimi(sv)})`;
    select.appendChild(opt);
  });

  if (prevVal && state.data.budget.savings.some((s) => s.id === prevVal)) {
    select.value = prevVal;
  }

  kumbaraMiktarKutusunuAyarla();
}

function kumbaraMiktarKutusunuAyarla() {
  const lang = aktifDil();
  const select = document.getElementById("tx-vault-select");
  const amtInput = document.getElementById("tx-vault-amount-input");
  const hedef = (state.data.budget.savings || []).find((s) => s.id === select.value);

  if (!hedef) {
    amtInput.hidden = true;
    amtInput.value = "";
    return;
  }

  amtInput.hidden = false;
  amtInput.placeholder = t(lang, "budget.vaultAddAmountPlaceholder", {
    unit: kumbaraBirimi(hedef),
  });
}

function taksitOnizlemeyiGuncelle() {
  const preview = document.getElementById("tx-installment-preview");
  if (!preview || budgetUI.txType !== "expense" || budgetUI.paymentMethod !== "card" || budgetUI.installments <= 1) {
    if (preview) preview.hidden = true;
    return;
  }
  const tutar = parseFloat(document.getElementById("tx-amount-input").value);
  if (!tutar || tutar <= 0) {
    preview.hidden = true;
    return;
  }
  const n = budgetUI.installments;
  const aylik = Math.round((tutar / n) * 100) / 100;
  const startKey = budgetUI.selectedMonthKey;
  const endKey = ayEkle(startKey, n - 1);

  preview.hidden = false;
  preview.textContent = t(aktifDil(), "budget.installmentPreview", {
    count: n,
    each: paraFormatla(aylik),
    start: ayEtiketi(startKey, true),
    end: ayEtiketi(endKey, true),
  });
}

function butceNotOnerileriniGuncelle(zorlaGoster = false) {
  const chipsWrap = document.getElementById("budget-note-chips");
  const noteInput = document.getElementById("tx-note-input");
  if (!chipsWrap || !noteInput) return;

  const aranan = kucukHarf(noteInput.value);
  if (!zorlaGoster && !aranan) {
    chipsWrap.hidden = true;
    chipsWrap.innerHTML = "";
    return;
  }

  const benzersiz = [];
  const gorulen = new Set();
  state.data.budget.transactions.forEach((tx) => {
    const temiz = (tx.note || "").trim();
    if (!temiz) return;
    const key = kucukHarf(temiz);
    if (gorulen.has(key)) return;
    gorulen.add(key);
    benzersiz.push(temiz);
  });

  const eslesen = benzersiz
    .filter((metin) => {
      const k = kucukHarf(metin);
      if (aranan && k === aranan) return false;
      return !aranan || k.includes(aranan);
    })
    .slice(0, 6);

  chipsWrap.innerHTML = "";
  if (eslesen.length === 0) {
    chipsWrap.hidden = true;
    return;
  }

  eslesen.forEach((metin) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "suggestion-chip";
    chip.textContent = metin;
    chip.addEventListener("pointerdown", (ev) => {
      ev.preventDefault();
      noteInput.value = metin;
      chipsWrap.hidden = true;
      chipsWrap.innerHTML = "";
      noteInput.focus();
    });
    chipsWrap.appendChild(chip);
  });
  chipsWrap.hidden = false;
}

function grafigiCiz(txList, type) {
  const lang = aktifDil();
  const wrap = document.getElementById("budget-chart-wrap");
  wrap.innerHTML = "";

  const ilgili = txList.filter((tx) => tx.type === type);
  if (ilgili.length === 0) {
    const empty = document.createElement("p");
    empty.className = "budget-empty-note";
    empty.textContent = t(
      lang,
      type === "income" ? "budget.emptyChartIncome" : "budget.emptyChartExpense"
    );
    wrap.appendChild(empty);
    return;
  }

  const toplam = ilgili.reduce((acc, tx) => acc + (Number(tx.amount) || 0), 0);
  const gruplar = {};

  ilgili.forEach((tx) => {
    if (!gruplar[tx.category]) {
      gruplar[tx.category] = { catId: tx.category, total: 0, count: 0 };
    }
    gruplar[tx.category].total += Number(tx.amount) || 0;
    gruplar[tx.category].count += 1;
  });

  const sirali = Object.values(gruplar).sort((a, b) => b.total - a.total);

  sirali.forEach((g) => {
    const info = kategoriBilgisi(g.catId, type);
    const pct = toplam > 0 ? Math.round((g.total / toplam) * 100) : 0;

    const row = document.createElement("div");
    row.className = "chart-row";

    const top = document.createElement("div");
    top.className = "chart-row-top";

    const name = document.createElement("span");
    name.className = "chart-cat-name";
    name.textContent = `${info.icon} ${info.name}`;

    const meta = document.createElement("span");
    meta.className = "chart-cat-val";
    meta.textContent = `${paraFormatla(g.total)} · ${yuzdeFormatla(lang, pct)}`;

    top.append(name, meta);

    const track = document.createElement("div");
    track.className = "chart-track";
    const bar = document.createElement("div");
    bar.className = "chart-fill";
    bar.style.width = `${Math.max(pct, 3)}%`;
    bar.style.background = info.color;
    track.appendChild(bar);

    const sub = document.createElement("div");
    sub.className = "chart-row-sub";
    sub.textContent = t(lang, "budget.txCount", { count: g.count });

    row.append(top, track, sub);
    wrap.appendChild(row);
  });
}

function islemleriCiz(txList) {
  const ul = document.getElementById("budget-tx-list");
  const emptyEl = document.getElementById("budget-tx-empty");

  document.querySelectorAll("[data-tx-filter]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.txFilter === budgetUI.listFilter);
  });

  const filtrelenmis = txList.filter((tx) => {
    if (budgetUI.listFilter === "income") return tx.type === "income";
    if (budgetUI.listFilter === "expense") return tx.type === "expense";
    if (budgetUI.listFilter === "cash") return tx.type === "expense" && tx.payment === "cash";
    if (budgetUI.listFilter === "card") return tx.type === "expense" && tx.payment === "card";
    return true;
  });

  ul.innerHTML = "";
  emptyEl.hidden = filtrelenmis.length > 0;

  filtrelenmis.forEach((tx) => {
    const info = kategoriBilgisi(tx.category, tx.type);
    const li = document.createElement("li");
    li.className = `tx-card ${tx.type === "income" ? "is-income" : "is-expense"}`;

    const icon = document.createElement("div");
    icon.className = "tx-icon";
    icon.textContent = info.icon;

    const mid = document.createElement("div");
    mid.className = "tx-mid";
    mid.addEventListener("click", () => islemDuzenlemePenceresiniAc(tx));

    const title = document.createElement("div");
    title.className = "tx-title";
    title.textContent = tx.note ? `${info.name} · ${tx.note}` : info.name;

    const tags = document.createElement("div");
    tags.className = "tx-tags";

    const tarihMetni = tx.dateISO ? tarihEtiketi(tx.dateISO) : (tx.createdAt || "");
    const parts = [tarihMetni];
    if (tx.type === "expense") {
      parts.push(tx.payment === "card" ? "💳" : "💵");
    }
    if (tx.installmentTotal > 1) {
      parts.push(`${tx.installmentIndex}/${tx.installmentTotal}`);
    }
    if (tx.recurring) {
      parts.push("🔁");
    }
    tags.textContent = parts.filter(Boolean).join(" · ");

    mid.append(title, tags);

    const amount = document.createElement("div");
    amount.className = `tx-amount ${tx.type === "income" ? "is-positive" : "is-negative"}`;
    amount.textContent = `${tx.type === "income" ? "+" : "-"}${paraFormatla(tx.amount)}`;

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "delete-btn";
    delBtn.textContent = "✕";
    delBtn.addEventListener("click", () => islemSil(tx));

    li.append(icon, mid, amount, delBtn);
    ul.appendChild(li);
  });
}

// ==================== BÜTÇE AKSİYONLARI (PASTEL DİALOGLARLA) ====================

// ==================== BÜTÇE KATEGORİ EKLEME PENCERESİ ====================

function kategoriEklePenceresiniCiz() {
  const lang = aktifDil();
  const isExpense = budgetUI.txType === "expense";
  const quickSec = document.getElementById("cat-quick-section");
  const quickGrid = document.getElementById("cat-quick-grid");
  const iconGrid = document.getElementById("cat-icon-grid");
  const addedSec = document.getElementById("cat-added-section");
  const addedList = document.getElementById("cat-added-list");

  // 1. Giderde tek tıkla eklenebilir hazır popüler öneriler
  quickSec.hidden = !isExpense;
  if (isExpense) {
    quickGrid.innerHTML = "";
    OPTIONAL_EXPENSE_CATEGORIES.forEach((opt) => {
      const ekliMi = state.data.budget.customCategories.some(
        (c) => c.type === "expense" && c.id === opt.id
      );
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `cat-quick-chip ${ekliMi ? "is-added" : ""}`;
      const ad = t(lang, `budget.categories.${opt.id}`);
      btn.textContent = `${opt.icon} ${ad}${ekliMi ? " ✓" : " +"}`;
      btn.addEventListener("click", () => {
        if (ekliMi) {
          state.data.budget.customCategories = state.data.budget.customCategories.filter(
            (c) => !(c.type === "expense" && c.id === opt.id)
          );
          if (budgetUI.selectedCategory === opt.id) budgetUI.selectedCategory = "market";
        } else {
          state.data.budget.customCategories.push({
            id: opt.id,
            presetKey: opt.id,
            type: "expense",
            icon: opt.icon,
            color: opt.color,
            custom: true,
          });
          budgetUI.selectedCategory = opt.id;
        }
        ekraniGuncelle();
        kategoriEklePenceresiniCiz();
      });
      quickGrid.appendChild(btn);
    });
  }

  // 2. Özel kategori ikon seçici
  const ikonlar = isExpense ? CAT_EXPENSE_ICONS : CAT_INCOME_ICONS;
  if (!ikonlar.includes(budgetUI.selectedCatIcon)) {
    budgetUI.selectedCatIcon = ikonlar[0];
  }
  iconGrid.innerHTML = "";
  ikonlar.forEach((ik) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `vault-icon-opt ${budgetUI.selectedCatIcon === ik ? "is-selected" : ""}`;
    btn.textContent = ik;
    btn.addEventListener("click", () => {
      budgetUI.selectedCatIcon = ik;
      kategoriEklePenceresiniCiz();
    });
    iconGrid.appendChild(btn);
  });

  // 3. Kullanıcının eklediği özel kategoriler (kaldırılabilir)
  const eklenmisler = state.data.budget.customCategories.filter((c) => c.type === budgetUI.txType);
  addedSec.hidden = eklenmisler.length === 0;
  addedList.innerHTML = "";
  eklenmisler.forEach((cat) => {
    const info = kategoriBilgisi(cat.id, budgetUI.txType);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cat-quick-chip is-removable";
    btn.textContent = `${info.icon} ${info.name} ✕`;
    btn.addEventListener("click", () => {
      state.data.budget.customCategories = state.data.budget.customCategories.filter(
        (c) => !(c.type === budgetUI.txType && c.id === cat.id)
      );
      if (budgetUI.selectedCategory === cat.id) {
        budgetUI.selectedCategory = budgetUI.txType === "income" ? "salary" : "market";
      }
      ekraniGuncelle();
      kategoriEklePenceresiniCiz();
    });
    addedList.appendChild(btn);
  });
}

function kategoriEklePenceresiniAc() {
  document.getElementById("cat-custom-name").value = "";
  budgetUI.selectedCatIcon = budgetUI.txType === "income" ? "✨" : "🏷️";
  kategoriEklePenceresiniCiz();
  document.getElementById("budget-cat-modal").hidden = false;
  document.getElementById("cat-custom-name").focus();
}

function kategoriEklePenceresiniKapat() {
  document.getElementById("budget-cat-modal").hidden = true;
}

async function islemEkle(event) {
  event.preventDefault();
  const lang = aktifDil();
  const amountInput = document.getElementById("tx-amount-input");
  const noteInput = document.getElementById("tx-note-input");
  const dateInput = document.getElementById("tx-date-input");
  const recurringCheck = document.getElementById("tx-recurring-check");
  const vaultSelect = document.getElementById("tx-vault-select");
  const vaultAmtInput = document.getElementById("tx-vault-amount-input");

  const tutar = parseFloat(String(amountInput.value).replace(",", "."));
  if (!tutar || tutar <= 0) {
    amountInput.focus();
    return;
  }

  let dateISO = dateInput.value || ayIciVarsayilanTarih(budgetUI.selectedMonthKey);
  const monthKey = dateISO.slice(0, 7) || budgetUI.selectedMonthKey;
  ayiGarantile(monthKey);

  let note = noteInput.value.trim();

  // Çift tıklama koruması: aynı kayıt 15 sn içinde tekrar basıldıysa emin misin diye sor
  const now = Date.now();
  const sig = `${monthKey}|${budgetUI.txType}|${tutar}|${budgetUI.selectedCategory}|${note}`;
  if (budgetUI.lastAddedSig && budgetUI.lastAddedSig.sig === sig && now - budgetUI.lastAddedSig.time < 15000) {
    const devam = await pastelConfirm({
      title: t(lang, "tabs.budget"),
      message: t(lang, "budget.duplicateConfirm"),
    });
    if (!devam) return;
  }
  budgetUI.lastAddedSig = { sig, time: now };

  // "Birikim" kategorisinde kumbara seçildiyse kumbarayı da artır
  if (budgetUI.txType === "expense" && budgetUI.selectedCategory === "savings" && vaultSelect.value) {
    const hedef = state.data.budget.savings.find((s) => s.id === vaultSelect.value);
    if (hedef) {
      const ayniBirim = kumbaraBirimi(hedef) === aktifParaBirimi().symbol;
      const girilen = parseFloat(String(vaultAmtInput.value).replace(",", "."));
      const eklenecek = girilen > 0 ? girilen : (ayniBirim ? tutar : 0);
      if (eklenecek > 0) {
        hedef.amount = Math.round(((Number(hedef.amount) || 0) + eklenecek) * 100) / 100;
        if (!note) {
          note = `${birimliTutarFormatla(eklenecek, kumbaraBirimi(hedef))} → ${kumbaraGorunenAdi(hedef)}`;
        }
      }
    }
  }

  if (budgetUI.txType === "expense" && budgetUI.paymentMethod === "card" && budgetUI.installments > 1) {
    const n = budgetUI.installments;
    const groupId = yeniId("inst");
    const base = Math.floor((tutar / n) * 100) / 100;
    const sonTaksit = Math.round((tutar - base * (n - 1)) * 100) / 100;
    const gun = dateISO.slice(8, 10) || "01";

    for (let i = 0; i < n; i++) {
      const targetMonth = ayEkle(monthKey, i);
      ayiGarantile(targetMonth);
      const hedefGun = String(Math.min(Number(gun), 28)).padStart(2, "0");
      const hedefISO = i === 0 ? dateISO : `${targetMonth}-${hedefGun}`;
      state.data.budget.transactions.unshift({
        id: yeniId("tx"),
        monthKey: targetMonth,
        dateISO: hedefISO,
        type: "expense",
        amount: i === n - 1 ? sonTaksit : base,
        category: budgetUI.selectedCategory,
        note,
        payment: "card",
        recurring: false,
        installmentGroupId: groupId,
        installmentIndex: i + 1,
        installmentTotal: n,
        createdAt: tarihEtiketi(hedefISO),
      });
    }
  } else {
    state.data.budget.transactions.unshift({
      id: yeniId("tx"),
      monthKey,
      dateISO,
      type: budgetUI.txType,
      amount: Math.round(tutar * 100) / 100,
      category: budgetUI.selectedCategory,
      note,
      payment: budgetUI.txType === "income" ? "cash" : budgetUI.paymentMethod,
      recurring: budgetUI.txType === "expense" ? Boolean(recurringCheck.checked) : false,
      installmentGroupId: null,
      installmentIndex: 1,
      installmentTotal: 1,
      createdAt: tarihEtiketi(dateISO),
    });
  }

  const hedefAyFarkli = monthKey !== budgetUI.selectedMonthKey;
  const hedefAyAdi = hedefAyFarkli ? ayEtiketi(monthKey) : "";

  amountInput.value = "";
  noteInput.value = "";
  vaultAmtInput.value = "";
  recurringCheck.checked = false;
  budgetUI.installments = 1;
  amountInput.focus();

  akilliSiralamaUygula("budget");
  ekraniGuncelle();

  if (hedefAyFarkli) {
    await pastelAlert({
      title: t(lang, "tabs.budget"),
      message: t(lang, "budget.addedToOtherMonth", { month: hedefAyAdi }),
    });
  }
}

async function islemSil(tx) {
  const lang = aktifDil();
  if (tx.installmentGroupId && tx.installmentTotal > 1) {
    const secim = await pastelChoice({
      title: t(lang, "common.deleteBtn"),
      message: t(lang, "budget.deleteInstallmentConfirm", { total: tx.installmentTotal }),
      options: [
        { label: t(lang, "budget.deleteInstallmentAllBtn"), value: "all", variant: "danger" },
        { label: t(lang, "budget.deleteInstallmentSingleBtn"), value: "single", variant: "secondary" },
        { label: t(lang, "common.cancelBtn"), value: null, variant: "ghost" },
      ],
    });
    if (!secim) return;
    if (secim === "all") {
      state.data.budget.transactions = state.data.budget.transactions.filter(
        (item) => item.installmentGroupId !== tx.installmentGroupId
      );
    } else if (secim === "single") {
      state.data.budget.transactions = state.data.budget.transactions.filter(
        (item) => item.id !== tx.id
      );
    }
  } else {
    // Devir kaydı siliniyorsa kaynak ayın devredilen tutarını geri iade et (M-09)
    if (tx.category === "carryover" && tx.carryoverFromMonth && state.data.budget.months[tx.carryoverFromMonth]) {
      const kaynakMeta = state.data.budget.months[tx.carryoverFromMonth];
      kaynakMeta.savedOut = Math.max(
        0,
        Math.round(((Number(kaynakMeta.savedOut) || 0) - (Number(tx.amount) || 0)) * 100) / 100
      );
    }
    state.data.budget.transactions = state.data.budget.transactions.filter(
      (item) => item.id !== tx.id
    );
  }
  ekraniGuncelle();
}

async function butceLimitiAyarla() {
  const lang = aktifDil();
  const meta = ayiGarantile(budgetUI.selectedMonthKey);
  const giris = await pastelPrompt({
    title: t(lang, "budget.limitLabel"),
    message: t(lang, "budget.limitPrompt", { currency: aktifParaBirimi().symbol }),
    defaultValue: meta.limit > 0 ? String(meta.limit) : "",
    inputType: "number",
  });
  if (giris === null) return;
  const val = parseFloat(String(giris).replace(",", "."));
  meta.limit = !isNaN(val) && val > 0 ? Math.round(val * 100) / 100 : 0;
  ekraniGuncelle();
}

async function krediKartiOde() {
  const lang = aktifDil();
  const s = hesaplaAyOzeti(budgetUI.selectedMonthKey);
  if (s.cardDue <= 0) return;

  const giris = await pastelPrompt({
    title: t(lang, "budget.payCardBtn"),
    message: t(lang, "budget.payCardPrompt", {
      currency: aktifParaBirimi().symbol,
      due: paraFormatla(s.cardDue),
    }),
    defaultValue: String(s.cardDue),
    inputType: "number",
  });
  if (giris === null) return;
  const odenen = parseFloat(String(giris).replace(",", "."));
  if (!odenen || odenen <= 0) return;

  const meta = ayiGarantile(budgetUI.selectedMonthKey);
  meta.cardPaid = Math.min(s.cardExpense, Math.round(((meta.cardPaid || 0) + odenen) * 100) / 100);
  ekraniGuncelle();
}

function kartOdemesiniSifirla() {
  const meta = ayiGarantile(budgetUI.selectedMonthKey);
  meta.cardPaid = 0;
  ekraniGuncelle();
}

async function sonrakiAyaDevret() {
  const lang = aktifDil();
  const s = hesaplaAyOzeti(budgetUI.selectedMonthKey);
  if (s.cashInHand <= 0) return;

  const nextKey = ayEkle(budgetUI.selectedMonthKey, 1);
  const nextLabel = ayEtiketi(nextKey);
  const giris = await pastelPrompt({
    title: t(lang, "budget.carryOverBtn"),
    message: t(lang, "budget.carryOverPrompt", {
      currency: aktifParaBirimi().symbol,
      nextMonth: nextLabel,
    }),
    defaultValue: String(Math.round(s.cashInHand * 100) / 100),
    inputType: "number",
  });
  if (giris === null) return;
  const tutar = parseFloat(String(giris).replace(",", "."));
  if (!tutar || tutar <= 0) return;

  if (tutar > s.cashInHand + 0.001) {
    await pastelAlert({
      title: t(lang, "budget.carryOverBtn"),
      message: t(lang, "budget.carryOverExceedsWarning", { cash: paraFormatla(s.cashInHand) }),
    });
    return;
  }

  ayiGarantile(nextKey);
  const meta = ayiGarantile(budgetUI.selectedMonthKey);
  meta.savedOut = Math.round(((meta.savedOut || 0) + tutar) * 100) / 100;
  const nextISO = `${nextKey}-01`;

  state.data.budget.transactions.unshift({
    id: yeniId("tx"),
    monthKey: nextKey,
    dateISO: nextISO,
    type: "income",
    amount: Math.round(tutar * 100) / 100,
    category: "carryover",
    carryoverFromMonth: budgetUI.selectedMonthKey,
    note: ayEtiketi(budgetUI.selectedMonthKey, true),
    payment: "cash",
    recurring: false,
    installmentGroupId: null,
    installmentIndex: 1,
    installmentTotal: 1,
    createdAt: tarihEtiketi(nextISO),
  });

  ekraniGuncelle();
  await pastelAlert({
    title: t(lang, "budget.carryOverBtn"),
    message: t(lang, "budget.carryOverDone", { amount: paraFormatla(tutar), nextMonth: nextLabel }),
  });
}

// ==================== SABİT GİDERLERİ DÜZENLEYEREK AKTARMA PENCERESİ ====================

function sabitGiderPenceresiniAc() {
  const lang = aktifDil();
  const monthKey = budgetUI.selectedMonthKey;
  const prevKey = ayEkle(monthKey, -1);
  const prevRecurring = state.data.budget.transactions.filter(
    (tx) => tx.monthKey === prevKey && tx.type === "expense" && tx.recurring
  );
  if (prevRecurring.length === 0) return;

  const buAyTx = state.data.budget.transactions.filter(
    (tx) => tx.monthKey === monthKey && tx.type === "expense"
  );

  const listEl = document.getElementById("recurring-checklist");
  listEl.innerHTML = "";

  prevRecurring.forEach((tx, idx) => {
    const info = kategoriBilgisi(tx.category, "expense");
    const zatenVar = buAyTx.some(
      (cur) => cur.category === tx.category && (cur.note || "").trim() === (tx.note || "").trim()
    );

    const row = document.createElement("div");
    row.className = "recurring-item-row";
    row.dataset.srcIndex = String(idx);

    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = !zatenVar; // Bu ay zaten ekliyse çift eklemeyi önlemek için boş gelir!

    const infoWrap = document.createElement("div");
    infoWrap.className = "recurring-item-info";

    const nameEl = document.createElement("div");
    nameEl.className = "recurring-item-name";
    nameEl.textContent = `${info.icon} ${tx.note || info.name}`;

    const subEl = document.createElement("div");
    subEl.className = "recurring-item-sub";
    subEl.textContent = zatenVar
      ? `✓ ${t(lang, "budget.recurringAlreadyAdded")}`
      : `${tx.payment === "card" ? "💳" : "💵"} ${info.name}`;

    infoWrap.append(nameEl, subEl);

    const amtInput = document.createElement("input");
    amtInput.type = "number";
    amtInput.step = "any";
    amtInput.min = "0";
    amtInput.inputMode = "decimal";
    amtInput.className = "text-input recurring-amt-input";
    amtInput.value = String(tx.amount);

    row.append(cb, infoWrap, amtInput);
    listEl.appendChild(row);
  });

  document.getElementById("recurring-modal").hidden = false;
}

function sabitGiderPenceresiniKapat() {
  document.getElementById("recurring-modal").hidden = true;
}

// ==================== İŞLEM DÜZENLEME PENCERESİ ====================

function islemDuzenlemePenceresiniAc(tx) {
  budgetUI.editingTxId = tx.id;
  budgetUI.editTxPayMethod = tx.payment || "cash";

  document.getElementById("edit-tx-amount").value = String(tx.amount);
  document.getElementById("edit-tx-note").value = tx.note || "";
  document.getElementById("edit-tx-date").value = tx.dateISO || ayIciVarsayilanTarih(tx.monthKey);

  const catSelect = document.getElementById("edit-tx-category");
  catSelect.innerHTML = "";
  tumKategoriler(tx.type).forEach((cat) => {
    const info = kategoriBilgisi(cat.id, tx.type);
    const opt = document.createElement("option");
    opt.value = cat.id;
    opt.textContent = `${info.icon} ${info.name}`;
    catSelect.appendChild(opt);
  });
  catSelect.value = tx.category;

  const expFields = document.getElementById("edit-tx-expense-fields");
  expFields.hidden = tx.type !== "expense";
  document.getElementById("edit-tx-recurring").checked = Boolean(tx.recurring);

  document.querySelectorAll("[data-edit-pay]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.editPay === budgetUI.editTxPayMethod);
  });

  document.getElementById("tx-edit-modal").hidden = false;
  document.getElementById("edit-tx-amount").focus();
}

function islemDuzenlemePenceresiniKapat() {
  document.getElementById("tx-edit-modal").hidden = true;
  budgetUI.editingTxId = null;
}

// ==================== DİĞER BÜTÇE MODALLARI (AY / KUMBARA) ====================

function ayEklePenceresiniAc() {
  const modal = document.getElementById("month-modal");
  const monthSel = document.getElementById("month-select-month");
  const yearSel = document.getElementById("month-select-year");

  const keys = Object.keys(state.data.budget.months).sort();
  const son = keys.length > 0 ? ayEkle(keys[keys.length - 1], 1) : simdikiAyAnahtari();
  const [defYear, defMonth] = son.split("-").map(Number);

  // 12 ayı seçili dilde doldur (Safari, Firefox, Chrome %100 uyumlu!)
  monthSel.innerHTML = "";
  for (let m = 1; m <= 12; m++) {
    const opt = document.createElement("option");
    opt.value = String(m).padStart(2, "0");
    opt.textContent = new Date(2026, m - 1, 1).toLocaleDateString(aktifLocale(), { month: "long" });
    monthSel.appendChild(opt);
  }
  monthSel.value = String(defMonth).padStart(2, "0");

  // Yıl seçenekleri (2023 - 2035)
  const simdikiYil = new Date().getFullYear();
  const minYil = Math.min(2023, simdikiYil - 3);
  const maxYil = Math.max(2035, simdikiYil + 8);
  yearSel.innerHTML = "";
  for (let y = minYil; y <= maxYil; y++) {
    const opt = document.createElement("option");
    opt.value = String(y);
    opt.textContent = String(y);
    yearSel.appendChild(opt);
  }
  yearSel.value = String(defYear);

  modal.hidden = false;
}

function ayEklePenceresiniKapat() {
  document.getElementById("month-modal").hidden = true;
}

function kumbaraSecicileriniCiz(seciliBirim) {
  const unitChips = document.getElementById("vault-unit-chips");
  unitChips.innerHTML = "";
  VAULT_UNITS.forEach((u) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `unit-chip ${seciliBirim === u ? "is-selected" : ""}`;
    btn.textContent = u;
    btn.addEventListener("click", () => {
      document.getElementById("vault-unit-input").value = u;
      kumbaraSecicileriniCiz(u);
      if (budgetUI.editingVaultId) kumbaraBakiyeGostergesiniGuncelle();
    });
    unitChips.appendChild(btn);
  });

  const iconGrid = document.getElementById("vault-icon-grid");
  iconGrid.innerHTML = "";
  VAULT_ICONS.forEach((ik) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `vault-icon-opt ${budgetUI.selectedVaultIcon === ik ? "is-selected" : ""}`;
    btn.textContent = ik;
    btn.addEventListener("click", () => {
      budgetUI.selectedVaultIcon = ik;
      kumbaraSecicileriniCiz(document.getElementById("vault-unit-input").value.trim());
    });
    iconGrid.appendChild(btn);
  });
}

function kumbaraBakiyeGostergesiniGuncelle() {
  const display = document.getElementById("vault-current-display");
  const unit = document.getElementById("vault-unit-input").value.trim() || aktifParaBirimi().symbol;
  display.textContent = birimliTutarFormatla(budgetUI.vaultDraftBalance, unit);
}

function kumbaraPenceresiniAc(item = null) {
  const lang = aktifDil();
  const modal = document.getElementById("vault-modal");
  const title = document.getElementById("vault-modal-title");
  const labelInput = document.getElementById("vault-label-input");
  const unitInput = document.getElementById("vault-unit-input");
  const amountInput = document.getElementById("vault-amount-input");
  const balanceBar = document.getElementById("vault-balance-bar");
  const stepRow = document.getElementById("vault-step-row");
  const addBtn = document.getElementById("vault-add-btn");
  const subBtn = document.getElementById("vault-sub-btn");
  const delBtn = document.getElementById("delete-vault-btn");

  if (item) {
    budgetUI.editingVaultId = item.id;
    budgetUI.vaultDraftBalance = Number(item.amount) || 0;
    budgetUI.selectedVaultIcon = kumbaraIkonu(item);
    title.textContent = t(lang, "budget.vaultModalEdit");
    labelInput.value = kumbaraGorunenAdi(item);
    unitInput.value = kumbaraBirimi(item);
    amountInput.value = "";
    amountInput.placeholder = t(lang, "budget.vaultDeltaPlaceholder");
    balanceBar.hidden = false;
    addBtn.hidden = false;
    subBtn.hidden = false;
    stepRow.classList.remove("is-create-mode");
    delBtn.hidden = false;
    kumbaraBakiyeGostergesiniGuncelle();
  } else {
    budgetUI.editingVaultId = null;
    budgetUI.vaultDraftBalance = 0;
    budgetUI.selectedVaultIcon = "✨";
    title.textContent = t(lang, "budget.vaultModalNew");
    labelInput.value = "";
    unitInput.value = aktifParaBirimi().symbol;
    amountInput.value = "";
    amountInput.placeholder = t(lang, "budget.vaultAmountPlaceholder");
    balanceBar.hidden = true;
    addBtn.hidden = true;
    subBtn.hidden = true;
    stepRow.classList.add("is-create-mode");
    delBtn.hidden = true;
  }

  kumbaraSecicileriniCiz(unitInput.value.trim());
  modal.hidden = false;
  if (item) amountInput.focus();
  else labelInput.focus();
}

function kumbaraPenceresiniKapat() {
  document.getElementById("vault-modal").hidden = true;
  budgetUI.editingVaultId = null;
}

// Devir (carryover) işlemi düzenlendiğinde kaynak ayın savedOut tutarını senkron tutar (A-06)
function devirDuzenlemedeSavedOutGuncelle(months, tx, eskiTutar, eskiKategori, yeniTutar, yeniKategori) {
  if (!months || !tx || !tx.carryoverFromMonth || !months[tx.carryoverFromMonth]) return;
  const kaynakMeta = months[tx.carryoverFromMonth];
  const mevcut = Number(kaynakMeta.savedOut) || 0;
  if (eskiKategori === "carryover" && yeniKategori === "carryover") {
    const fark = (Number(yeniTutar) || 0) - (Number(eskiTutar) || 0);
    kaynakMeta.savedOut = Math.max(0, Math.round((mevcut + fark) * 100) / 100);
  } else if (eskiKategori === "carryover" && yeniKategori !== "carryover") {
    kaynakMeta.savedOut = Math.max(0, Math.round((mevcut - (Number(eskiTutar) || 0)) * 100) / 100);
    delete tx.carryoverFromMonth;
  }
}

// Ortak Bütçe ay detayından Aylar görünümüne dönüş yardımcısı (buton + Android geri tuşu — A-05)
function butceAylarinaDon() {
  budgetUI.selectedMonthKey = null;
  if (typeof state !== "undefined") state.searchQuery = "";
  if (typeof searchInput !== "undefined" && searchInput) searchInput.value = "";
  ekraniGuncelle();
}

// ==================== BÜTÇE OLAYLARINI BAĞLAMA ====================

function butceOlaylariniBagla() {
  document.getElementById("budget-back-btn").addEventListener("click", butceAylarinaDon);

  // Ay Ekle
  document.getElementById("open-month-modal").addEventListener("click", ayEklePenceresiniAc);
  document.getElementById("close-month-modal").addEventListener("click", ayEklePenceresiniKapat);
  document.getElementById("cancel-month-modal").addEventListener("click", ayEklePenceresiniKapat);
  document.getElementById("month-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const y = document.getElementById("month-select-year").value;
    const m = document.getElementById("month-select-month").value;
    if (!y || !m) return;
    const val = `${y}-${m}`;
    ayiGarantile(val);
    budgetUI.collapsedYears[y] = false;
    budgetUI.selectedMonthKey = val;
    budgetUI.lastMonthSyncedDate = null;
    ayEklePenceresiniKapat();
    ekraniGuncelle();
  });

  // Kumbara Modalı (metin seçerken veya dışarı tıklayınca kazara kapanmaz; ✕ / Vazgeç / ESC ile kapanır)
  document.getElementById("open-vault-modal").addEventListener("click", () => kumbaraPenceresiniAc(null));
  document.getElementById("close-vault-modal").addEventListener("click", kumbaraPenceresiniKapat);
  document.getElementById("cancel-vault-btn").addEventListener("click", kumbaraPenceresiniKapat);

  document.getElementById("vault-add-btn").addEventListener("click", () => {
    const amountInput = document.getElementById("vault-amount-input");
    const delta = parseFloat(String(amountInput.value).replace(",", "."));
    if (!delta || delta <= 0) {
      amountInput.focus();
      return;
    }
    budgetUI.vaultDraftBalance = Math.round((budgetUI.vaultDraftBalance + delta) * 100) / 100;
    amountInput.value = "";
    kumbaraBakiyeGostergesiniGuncelle();
  });

  document.getElementById("vault-sub-btn").addEventListener("click", () => {
    const amountInput = document.getElementById("vault-amount-input");
    const delta = parseFloat(String(amountInput.value).replace(",", "."));
    if (!delta || delta <= 0) {
      amountInput.focus();
      return;
    }
    budgetUI.vaultDraftBalance = Math.max(0, Math.round((budgetUI.vaultDraftBalance - delta) * 100) / 100);
    amountInput.value = "";
    kumbaraBakiyeGostergesiniGuncelle();
  });

  document.getElementById("vault-step-add").addEventListener("click", () => {
    if (budgetUI.editingVaultId) {
      budgetUI.vaultDraftBalance = Math.round((budgetUI.vaultDraftBalance + 50) * 100) / 100;
      kumbaraBakiyeGostergesiniGuncelle();
    } else {
      const amountInput = document.getElementById("vault-amount-input");
      const cur = parseFloat(String(amountInput.value).replace(",", ".")) || 0;
      amountInput.value = String(Math.round((cur + 50) * 100) / 100);
    }
  });

  document.getElementById("vault-step-sub").addEventListener("click", () => {
    if (budgetUI.editingVaultId) {
      budgetUI.vaultDraftBalance = Math.max(0, Math.round((budgetUI.vaultDraftBalance - 50) * 100) / 100);
      kumbaraBakiyeGostergesiniGuncelle();
    } else {
      const amountInput = document.getElementById("vault-amount-input");
      const cur = parseFloat(String(amountInput.value).replace(",", ".")) || 0;
      amountInput.value = String(Math.max(0, Math.round((cur - 50) * 100) / 100));
    }
  });

  document.getElementById("vault-zero-btn").addEventListener("click", () => {
    budgetUI.vaultDraftBalance = 0;
    document.getElementById("vault-amount-input").value = "";
    kumbaraBakiyeGostergesiniGuncelle();
  });

  document.getElementById("vault-unit-input").addEventListener("input", (e) => {
    kumbaraSecicileriniCiz(e.target.value.trim());
    if (budgetUI.editingVaultId) kumbaraBakiyeGostergesiniGuncelle();
  });

  document.getElementById("vault-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const label = document.getElementById("vault-label-input").value.trim();
    const unit = document.getElementById("vault-unit-input").value.trim();
    const girilen = parseFloat(String(document.getElementById("vault-amount-input").value).replace(",", ".")) || 0;
    if (!label) return;

    if (budgetUI.editingVaultId) {
      const mevcut = state.data.budget.savings.find((s) => s.id === budgetUI.editingVaultId);
      if (mevcut) {
        const eskiTutar = Number(mevcut.amount) || 0;
        // Kullanıcı kutuya ör. 600 yazıp + Ekle'ye basmadan direkt Kaydet'e bassa bile üstüne ekler!
        const sonBakiye = girilen > 0
          ? Math.round((budgetUI.vaultDraftBalance + girilen) * 100) / 100
          : budgetUI.vaultDraftBalance;
        const yeniTutar = Math.max(0, sonBakiye);

        const eskiGorunenAd = kumbaraGorunenAdi(mevcut);
        if (label !== eskiGorunenAd) {
          mevcut.label = label;
          delete mevcut.defaultKey;
        }
        mevcut.icon = budgetUI.selectedVaultIcon;
        if (
          (mevcut.defaultKey === "emergency" || mevcut.defaultKey === "general" || mevcut.defaultKey === "cash") &&
          (!unit || unit === aktifParaBirimi().symbol)
        ) {
          mevcut.unit = null;
        } else {
          mevcut.unit = unit || aktifParaBirimi().symbol;
        }
        mevcut.amount = yeniTutar;

        if (!state.data.settings.hideVaultTip) {
          if (yeniTutar > eskiTutar) {
            budgetUI.vaultTipType = "increased";
          } else if (yeniTutar < eskiTutar) {
            budgetUI.vaultTipType = "decreased";
          }
        }
      }
    } else {
      const baslangic = Math.max(0, Math.round(girilen * 100) / 100);
      state.data.budget.savings.push({
        id: yeniId("sv"),
        icon: budgetUI.selectedVaultIcon,
        label,
        unit: unit || aktifParaBirimi().symbol,
        amount: baslangic,
      });
      if (!state.data.settings.hideVaultTip && baslangic > 0) {
        budgetUI.vaultTipType = "increased";
      }
    }

    kumbaraPenceresiniKapat();
    ekraniGuncelle();
  });

  // Bütçe Kategori Ekleme Penceresi olayları
  document.getElementById("close-budget-cat-modal").addEventListener("click", kategoriEklePenceresiniKapat);
  document.getElementById("budget-cat-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const ad = document.getElementById("cat-custom-name").value.trim();
    if (!ad) return;

    const yeniKat = {
      id: yeniId("cat"),
      type: budgetUI.txType,
      name: ad.slice(0, 24),
      icon: budgetUI.selectedCatIcon,
      color: budgetUI.txType === "income" ? "#2a9d8f" : "#9b5de5",
      custom: true,
    };
    state.data.budget.customCategories.push(yeniKat);
    budgetUI.selectedCategory = yeniKat.id;
    document.getElementById("cat-custom-name").value = "";
    ekraniGuncelle();
    kategoriEklePenceresiniKapat();
  });

  document.getElementById("delete-vault-btn").addEventListener("click", () => {
    if (!budgetUI.editingVaultId) return;
    state.data.budget.savings = state.data.budget.savings.filter(
      (s) => s.id !== budgetUI.editingVaultId
    );
    kumbaraPenceresiniKapat();
    ekraniGuncelle();
  });

  document.getElementById("vault-tip-close").addEventListener("click", () => {
    budgetUI.vaultTipType = null;
    kumbarayiCiz();
  });

  document.getElementById("vault-tip-dont-show").addEventListener("click", () => {
    state.data.settings.hideVaultTip = true;
    budgetUI.vaultTipType = null;
    ekraniGuncelle();
  });

  // Sabit Gider Aktarma Penceresi
  document.getElementById("copy-recurring-btn").addEventListener("click", sabitGiderPenceresiniAc);
  document.getElementById("close-recurring-modal").addEventListener("click", sabitGiderPenceresiniKapat);
  document.getElementById("cancel-recurring-btn").addEventListener("click", sabitGiderPenceresiniKapat);

  document.getElementById("recurring-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const monthKey = budgetUI.selectedMonthKey;
    const prevKey = ayEkle(monthKey, -1);
    const prevRecurring = state.data.budget.transactions.filter(
      (tx) => tx.monthKey === prevKey && tx.type === "expense" && tx.recurring
    );
    const defaultISO = ayIciVarsayilanTarih(monthKey);

    document.querySelectorAll("#recurring-checklist .recurring-item-row").forEach((row) => {
      const cb = row.querySelector('input[type="checkbox"]');
      const amtInput = row.querySelector(".recurring-amt-input");
      const src = prevRecurring[Number(row.dataset.srcIndex)];
      if (!cb.checked || !src) return;
      const tutar = parseFloat(String(amtInput.value).replace(",", "."));
      if (!tutar || tutar <= 0) return;

      state.data.budget.transactions.unshift({
        ...src,
        id: yeniId("tx"),
        monthKey,
        dateISO: defaultISO,
        amount: Math.round(tutar * 100) / 100,
        createdAt: tarihEtiketi(defaultISO),
      });
    });

    sabitGiderPenceresiniKapat();
    ekraniGuncelle();
  });

  // İşlem Düzenleme Penceresi
  document.getElementById("close-tx-edit-modal").addEventListener("click", islemDuzenlemePenceresiniKapat);
  document.getElementById("cancel-tx-edit-btn").addEventListener("click", islemDuzenlemePenceresiniKapat);

  document.querySelectorAll("[data-edit-pay]").forEach((btn) => {
    btn.addEventListener("click", () => {
      budgetUI.editTxPayMethod = btn.dataset.editPay;
      document.querySelectorAll("[data-edit-pay]").forEach((b) => {
        b.classList.toggle("is-active", b.dataset.editPay === budgetUI.editTxPayMethod);
      });
    });
  });

  document.getElementById("tx-edit-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const tx = state.data.budget.transactions.find((item) => item.id === budgetUI.editingTxId);
    if (!tx) return;

    const tutar = parseFloat(String(document.getElementById("edit-tx-amount").value).replace(",", "."));
    if (!tutar || tutar <= 0) return;

    const dateISO = document.getElementById("edit-tx-date").value || tx.dateISO || ayIciVarsayilanTarih(tx.monthKey);
    const newMonthKey = dateISO.slice(0, 7);
    ayiGarantile(newMonthKey);

    const eskiTutar = Number(tx.amount) || 0;
    const eskiKategori = tx.category;
    const yeniTutar = Math.round(tutar * 100) / 100;
    const yeniKategori = document.getElementById("edit-tx-category").value;

    devirDuzenlemedeSavedOutGuncelle(
      state.data.budget.months,
      tx,
      eskiTutar,
      eskiKategori,
      yeniTutar,
      yeniKategori
    );

    tx.amount = yeniTutar;
    tx.note = document.getElementById("edit-tx-note").value.trim();
    tx.category = yeniKategori;
    tx.dateISO = dateISO;
    tx.monthKey = newMonthKey;
    tx.createdAt = tarihEtiketi(dateISO);
    if (tx.type === "expense") {
      tx.payment = budgetUI.editTxPayMethod;
      tx.recurring = Boolean(document.getElementById("edit-tx-recurring").checked);
    }

    islemDuzenlemePenceresiniKapat();
    ekraniGuncelle();
  });

  document.getElementById("delete-tx-edit-btn").addEventListener("click", () => {
    const tx = state.data.budget.transactions.find((item) => item.id === budgetUI.editingTxId);
    islemDuzenlemePenceresiniKapat();
    if (tx) islemSil(tx);
  });

  // Ay içi aksiyon butonları
  document.getElementById("budget-limit-btn").addEventListener("click", butceLimitiAyarla);
  document.getElementById("pay-card-btn").addEventListener("click", krediKartiOde);
  document.getElementById("reset-card-paid-btn").addEventListener("click", kartOdemesiniSifirla);
  document.getElementById("carry-over-btn").addEventListener("click", sonrakiAyaDevret);

  // Hızlı işlem formu
  const txCatSelect = document.getElementById("tx-category-select");
  if (txCatSelect) {
    txCatSelect.addEventListener("change", (e) => {
      budgetUI.selectedCategory = e.target.value;
      girisFormunuCiz();
    });
  }
  const txAddCatBtn = document.getElementById("tx-add-cat-btn");
  if (txAddCatBtn) {
    txAddCatBtn.addEventListener("click", kategoriEklePenceresiniAc);
  }

  document.querySelectorAll("[data-tx-type]").forEach((btn) => {
    btn.addEventListener("click", () => {
      budgetUI.txType = btn.dataset.txType;
      girisFormunuCiz();
    });
  });

  document.querySelectorAll("[data-pay-method]").forEach((btn) => {
    btn.addEventListener("click", () => {
      budgetUI.paymentMethod = btn.dataset.payMethod;
      if (budgetUI.paymentMethod !== "card") budgetUI.installments = 1;
      girisFormunuCiz();
    });
  });

  document.getElementById("tx-vault-select").addEventListener("change", kumbaraMiktarKutusunuAyarla);
  document.getElementById("tx-amount-input").addEventListener("input", taksitOnizlemeyiGuncelle);
  document.getElementById("budget-tx-form").addEventListener("submit", islemEkle);

  // Bütçe açıklama önerileri (input'un altında, klavye veya kutu üstüne binmez)
  const txNoteInput = document.getElementById("tx-note-input");
  const budgetNoteChips = document.getElementById("budget-note-chips");
  if (txNoteInput && budgetNoteChips) {
    txNoteInput.addEventListener("input", () => butceNotOnerileriniGuncelle(false));
    txNoteInput.addEventListener("focus", () => butceNotOnerileriniGuncelle(true));
    txNoteInput.addEventListener("blur", () => {
      setTimeout(() => {
        budgetNoteChips.hidden = true;
      }, 150);
    });
  }

  // Bütçe Kilidi: Hızlı tekrar kilitle butonu
  const lockNowBtn = document.getElementById("budget-lock-now-btn");
  if (lockNowBtn) {
    lockNowBtn.addEventListener("click", () => {
      if (typeof butceyiTekrarKilitle === "function") {
        butceyiTekrarKilitle();
        butceEkraniniCiz();
        ustBilgiyiGuncelle();
      }
    });
  }

  // Alt görünüm sekmeleri & işlem filtreleri
  document.querySelectorAll("[data-budget-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      budgetUI.activeView = btn.dataset.budgetView;
      ayDetayiniCiz(budgetUI.selectedMonthKey);
    });
  });

  document.querySelectorAll("[data-tx-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      budgetUI.listFilter = btn.dataset.txFilter;
      ayDetayiniCiz(budgetUI.selectedMonthKey);
    });
  });
}
