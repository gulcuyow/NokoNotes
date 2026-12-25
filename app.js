/* ==========================================================================
   Listele Beni — Ana Uygulama Mantığı (JavaScript)
   Adım 1: 6 Dil, 5 Tema, Profil, Kaydırmalı & Sıralanabilir Menü
   Adım 2: Seçenek A Dönüşen Alt Çubuk, Özel Alışveriş Listeleri & Akıllı Reyon
   ========================================================================== */

const APP_VERSION = "2.4.0";
const STORAGE_KEY = "listele_beni_veriler_v1";
const VARSAYILAN_SEKME_SIRASI = ["todo", "shopping", "notes", "budget"];
const AVATARLAR = [
  "🦌", "🦊", "🐱", "🐶", "🐼", "🐻", "🐻‍❄️", "🐝",
  "🐮", "🐓", "🐔", "🐦", "🐰", "🦁", "🐨", "🦉",
];
const LISTE_IKONLARI = ["🛒", "📚", "✨", "🏠", "💍", "🎁", "🧳", "🐾", "👗", "🧰"];

// Alt menü sekme ikonları (SVG)
const TAB_ICONS = {
  todo: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="m9 12 2 2 4-4"/></svg>`,
  shopping: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7h12l-1 12a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L6 7Z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>`,
  notes: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4h9l5 5v11a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z"/><path d="M14 4v5h5"/><path d="M9 13h6"/><path d="M9 17h4"/></svg>`,
  budget: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18"/><circle cx="16.5" cy="14.5" r="1.2" fill="currentColor"/></svg>`,
  profile: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 19.5a7 7 0 0 1 14 0"/></svg>`,
};

// Varsayılan başlangıç alışveriş listeleri
function varsayilanAlisverisListeleri() {
  return [
    { id: "sl-market", defaultKey: "market", name: "Market", icon: "🛒", groceryMode: true,  grouped: false, autoGroup: false },
    { id: "sl-books",  defaultKey: "books",  name: "Kitap",  icon: "📚", groceryMode: false, grouped: false, autoGroup: false },
    { id: "sl-care",   defaultKey: "care",   name: "Bakım",  icon: "✨", groceryMode: false, grouped: false, autoGroup: false },
  ];
}

// İlk açılış için seçili dile uygun örnek veriler üretir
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
  if (THEMES.some((th) => th.id === temaId)) return temaId;
  const eslestirme = {
    pastel: "day",
    sparkle: "summer",
    christmas: "winter",
  };
  return eslestirme[temaId] || "day";
}

// Uygulamanın çalışma anındaki durumu
const state = {
  data: verileriYukle(),
  activeTab: "todo",
  activeShoppingListId: null,
  shoppingSubBarOpen: false,
  todoMode: "list",             // "list" | "calendar"
  todoFilter: "all",
  todoColorFilter: "all",       // "all" | "yellow" | "mint" | "blue" | "peach" | "lilac"
  selectedTodoColor: "",
  editingTodoId: null,
  editingTodoColor: "",
  calMonthKey: simdikiAyAnahtari(),
  calSelectedDate: bugunISO(),
  noteColorFilter: "all",       // "all" | "yellow" | "lilac" | "mint" | "peach"
  searchQuery: "",
  editingNoteId: null,
  selectedNoteColor: "yellow",
  editingNotePinned: false,
  editingListId: null,
  selectedListIcon: "🛒",
  editingCategoryItemId: null,
  editingShoppingItemId: null,
  editingCalEventId: null,
  editingCalColor: "",
  todayDrawerOpen: true,
  activeThemeGroup: "free",
  previewThemeId: null,
  previewSecondsLeft: 0,
  pendingPlusThemeId: null,
};

state.activeTab = state.data.settings.tabOrder[0] || "todo";
state.activeShoppingListId = state.data.shoppingLists[0]?.id || "sl-market";
state.shoppingSubBarOpen = state.activeTab === "shopping";

// ==================== HTML ELEMANLARI ====================
const appShell = document.getElementById("app-shell");
const appContent = document.getElementById("app-content");
const appBrandTitle = document.getElementById("app-brand-title");
const headerAvatarBtn = document.getElementById("header-avatar-btn");
const headerAvatar = document.getElementById("header-avatar");
const headerSubtitle = document.getElementById("header-subtitle");
const quickLangBtn = document.getElementById("quick-lang-btn");
const searchBox = document.getElementById("search-box");
const searchInput = document.getElementById("search-input");
const bottomNav = document.getElementById("bottom-nav");

const tabPanels = {
  todo: document.getElementById("panel-todo"),
  shopping: document.getElementById("panel-shopping"),
  notes: document.getElementById("panel-notes"),
  budget: document.getElementById("panel-budget"),
  profile: document.getElementById("panel-profile"),
};

// Yapılacaklar + Mini Takvim
const todoModeButtons = document.querySelectorAll("[data-todo-mode]");
const todoListView = document.getElementById("todo-list-view");
const todoCalendarView = document.getElementById("todo-calendar-view");
const todoTodayBanner = document.getElementById("todo-today-banner");
const todoTodayDrawer = document.getElementById("todo-today-drawer");
const todoTodayList = document.getElementById("todo-today-list");
const todoOpenCalTodayBtn = document.getElementById("todo-open-cal-today");
const todoForm = document.getElementById("todo-form");
const todoInput = document.getElementById("todo-input");
const todoList = document.getElementById("todo-list");
const todoEmpty = document.getElementById("todo-empty");
const todoFilterButtons = document.querySelectorAll("[data-todo-filter]");
const todoColorFilterBtns = document.querySelectorAll("[data-todo-color-filter]");
const todoComposerColorBtns = document.querySelectorAll("[data-todo-color]");
const todoClearDoneBtn = document.getElementById("todo-clear-done");
const todoEditModal = document.getElementById("todo-edit-modal");
const closeTodoEditModalBtn = document.getElementById("close-todo-edit-modal");
const cancelTodoEditBtn = document.getElementById("cancel-todo-edit-btn");
const todoEditForm = document.getElementById("todo-edit-form");
const todoEditTextInput = document.getElementById("todo-edit-text");
const todoEditColorBtns = document.querySelectorAll("[data-todo-edit-color]");

const calPrevBtn = document.getElementById("cal-prev-btn");
const calNextBtn = document.getElementById("cal-next-btn");
const calMonthLabel = document.getElementById("cal-month-label");
const calWeekdaysEl = document.getElementById("cal-weekdays");
const calDaysGrid = document.getElementById("cal-days-grid");
const calSelectedDateLabel = document.getElementById("cal-selected-date-label");
const calDayForm = document.getElementById("cal-day-form");
const calDayInput = document.getElementById("cal-day-input");
const calDayList = document.getElementById("cal-day-list");
const calDayEmpty = document.getElementById("cal-day-empty");
const calAddDetailedBtn = document.getElementById("cal-add-detailed-btn");
const calEventModal = document.getElementById("cal-event-modal");
const calEventModalTitle = document.getElementById("cal-event-modal-title");
const closeCalEventModalBtn = document.getElementById("close-cal-event-modal");
const calEventForm = document.getElementById("cal-event-form");
const calEventTextInput = document.getElementById("cal-event-text");
const calEventDateInput = document.getElementById("cal-event-date");
const calEventTimeInput = document.getElementById("cal-event-time");
const calEventRemindSelect = document.getElementById("cal-event-remind");
const calEventRepeatSelect = document.getElementById("cal-event-repeat");
const calRepeatHorizonHint = document.getElementById("cal-repeat-horizon-hint");
const calEventColorBtns = document.querySelectorAll("[data-cal-color]");
const calEventPlusHint = document.getElementById("cal-event-plus-hint");
const deleteCalEventBtn = document.getElementById("delete-cal-event-btn");
const cancelCalEventBtn = document.getElementById("cancel-cal-event-btn");

// Alışveriş
const activeListIconEl = document.getElementById("active-list-icon");
const activeListNameEl = document.getElementById("active-list-name");
const editActiveListBtn = document.getElementById("edit-active-list-btn");
const shoppingShareBtn = document.getElementById("shopping-share-btn");
const shoppingShowListsBtn = document.getElementById("shopping-show-lists-btn");
const shoppingForm = document.getElementById("shopping-form");
const shoppingNameInput = document.getElementById("shopping-name");
const shoppingQtyInput = document.getElementById("shopping-qty");
const shoppingUnitSelect = document.getElementById("shopping-unit");
const shoppingSuggestionsEl = document.getElementById("shopping-suggestions");
const shoppingSortBar = document.getElementById("shopping-sort-bar");
const shoppingArrangeBtn = document.getElementById("shopping-arrange-btn");
const shoppingAutoSortBtn = document.getElementById("shopping-auto-sort-btn");
const shoppingListContainer = document.getElementById("shopping-list-container");
const shoppingEmpty = document.getElementById("shopping-empty");
const shoppingEmptyIcon = document.getElementById("shopping-empty-icon");
const shoppingProgressWrap = document.getElementById("shopping-progress-wrap");
const shoppingProgressText = document.getElementById("shopping-progress-text");
const shoppingProgressFill = document.getElementById("shopping-progress-fill");
const shoppingClearBoughtBtn = document.getElementById("shopping-clear-bought");
const shoppingClearAllBtn = document.getElementById("shopping-clear-all");

// Notlar & Modal
const notesGrid = document.getElementById("notes-grid");
const notesEmpty = document.getElementById("notes-empty");
const openNoteModalBtn = document.getElementById("open-note-modal");
const noteFilterButtons = document.querySelectorAll("[data-note-filter]");

const noteModal = document.getElementById("note-modal");
const noteModalCard = document.getElementById("note-modal-card");
const noteModalTitle = document.getElementById("note-modal-title");
const closeNoteModalBtn = document.getElementById("close-note-modal");
const cancelNoteBtn = document.getElementById("cancel-note-btn");
const deleteNoteBtn = document.getElementById("delete-note-btn");
const pinNoteBtn = document.getElementById("pin-note-btn");
const copyNoteBtn = document.getElementById("copy-note-btn");
const noteForm = document.getElementById("note-form");
const noteTitleInput = document.getElementById("note-title-input");
const noteBodyInput = document.getElementById("note-body-input");
const colorDots = document.querySelectorAll(".color-dot");

// Pastel Mini Dialog (ham prompt/confirm/alert yerine)
const dialogModal = document.getElementById("dialog-modal");
const dialogTitleEl = document.getElementById("dialog-title");
const dialogMessageEl = document.getElementById("dialog-message");
const dialogForm = document.getElementById("dialog-form");
const dialogInput = document.getElementById("dialog-input");
const dialogCancelBtn = document.getElementById("dialog-cancel-btn");
const dialogCloseBtn = document.getElementById("dialog-close-btn");
const dialogOkBtn = document.getElementById("dialog-ok-btn");
const dialogStandardActions = document.getElementById("dialog-standard-actions");
const dialogChoiceActions = document.getElementById("dialog-choice-actions");
const privacyWelcomeModal = document.getElementById("privacy-welcome-modal");
const privacyAcceptBtn = document.getElementById("privacy-accept-btn");
let activeDialogResolver = null;
let activeDialogMode = "alert";
let depolamaUyarisiGosterildi = false;

// Alışveriş Listesi Modalı
const listModal = document.getElementById("list-modal");
const listModalTitle = document.getElementById("list-modal-title");
const closeListModalBtn = document.getElementById("close-list-modal");
const cancelListBtn = document.getElementById("cancel-list-btn");
const deleteListBtn = document.getElementById("delete-list-btn");
const saveListBtn = document.getElementById("save-list-btn");
const listForm = document.getElementById("list-form");
const listNameInput = document.getElementById("list-name-input");
const listIconGrid = document.getElementById("list-icon-grid");
const listGroceryModeCheckbox = document.getElementById("list-grocery-mode");

// Reyon / Kategori Seçici Modalı
const categoryModal = document.getElementById("category-modal");
const categoryModalTitle = document.getElementById("category-modal-title");
const closeCategoryModalBtn = document.getElementById("close-category-modal");
const categoryPickerGrid = document.getElementById("category-picker-grid");
const shoppingEditModal = document.getElementById("shopping-edit-modal");
const closeShoppingEditModalBtn = document.getElementById("close-shopping-edit-modal");
const cancelShoppingEditBtn = document.getElementById("cancel-shopping-edit-btn");
const shoppingEditForm = document.getElementById("shopping-edit-form");
const shoppingEditNameInput = document.getElementById("shopping-edit-name");
const shoppingEditQtyRow = document.getElementById("shopping-edit-qty-row");
const shoppingEditQtyInput = document.getElementById("shopping-edit-qty");
const shoppingEditUnitSelect = document.getElementById("shopping-edit-unit");

// Profil / Ayarlar
const profileNameInput = document.getElementById("profile-name-input");
const avatarGrid = document.getElementById("avatar-grid");
const languageGrid = document.getElementById("language-grid");
const currencyRow = document.getElementById("currency-row");
const themeGroupTabs = document.getElementById("theme-group-tabs");
const themeGrid = document.getElementById("theme-grid");
const plusStatusPill = document.getElementById("plus-status-pill");
const themePreviewBanner = document.getElementById("theme-preview-banner");
const themePreviewText = document.getElementById("theme-preview-text");
const themePreviewUnlockBtn = document.getElementById("theme-preview-unlock-btn");
const themePreviewCloseBtn = document.getElementById("theme-preview-close-btn");
const budgetLockSettingsCard = document.getElementById("budget-lock-settings-card");
const setupBudgetLockBtn = document.getElementById("setup-budget-lock-btn");
const changeBudgetPinBtn = document.getElementById("change-budget-pin-btn");
const disableBudgetLockBtn = document.getElementById("disable-budget-lock-btn");
const openPlusModalBtn = document.getElementById("open-plus-modal-btn");
const plusModal = document.getElementById("plus-modal");
const closePlusModalBtn = document.getElementById("close-plus-modal");
const plusPreviewThemeBtn = document.getElementById("plus-preview-theme-btn");
const plusTestToggleBtn = document.getElementById("plus-test-toggle-btn");
const pinModal = document.getElementById("pin-modal");
const pinModalTitle = document.getElementById("pin-modal-title");
const closePinModalBtn = document.getElementById("close-pin-modal");
const pinSetupNotice = document.getElementById("pin-setup-notice");
const pinStepKeypadWrap = document.getElementById("pin-step-keypad-wrap");
const pinRecoveryForm = document.getElementById("pin-recovery-form");
const pinRecoveryQInput = document.getElementById("pin-recovery-q");
const pinRecoveryAInput = document.getElementById("pin-recovery-a");
const pinRecoverySkipBtn = document.getElementById("pin-recovery-skip-btn");
const pinModalDots = document.getElementById("pin-modal-dots");
const pinModalError = document.getElementById("pin-modal-error");
const pinModalKeypad = document.getElementById("pin-modal-keypad");
const budgetPinDots = document.getElementById("budget-pin-dots");
const budgetPinError = document.getElementById("budget-pin-error");
const budgetPinKeypad = document.getElementById("budget-pin-keypad");
const budgetForgotPinBtn = document.getElementById("budget-forgot-pin-btn");
const fontSizeGrid = document.getElementById("font-size-grid");
const autoSortToggle = document.getElementById("auto-sort-toggle");
const splashSoundToggle = document.getElementById("splash-sound-toggle");
const replaySplashBtn = document.getElementById("replay-splash-btn");
const tabOrderList = document.getElementById("tab-order-list");
const resetTabOrderBtn = document.getElementById("reset-tab-order");
const exportBackupBtn = document.getElementById("export-backup-btn");
const exportExcelBtn = document.getElementById("export-excel-btn");
const importBackupBtn = document.getElementById("import-backup-btn");
const importBackupFile = document.getElementById("import-backup-file");
const resetAllDataBtn = document.getElementById("reset-all-data-btn");
const appVersionFooter = document.getElementById("app-version-footer");

// ==================== YARDIMCI FONKSİYONLAR ====================

function aktifDil() {
  return state.data.settings.language || "tr";
}

function aktifLocale() {
  const found = LANGUAGES.find((l) => l.code === aktifDil());
  return found ? found.locale : "tr-TR";
}

function aktifParaBirimi() {
  return CURRENCIES.find((c) => c.code === state.data.settings.currency) || CURRENCIES[0];
}

function yeniId(onEk) {
  return `${onEk}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function kucukHarf(metin) {
  return (metin || "").toLocaleLowerCase(aktifLocale()).trim();
}

function simdikiZamanMetni() {
  return new Date().toLocaleString(aktifLocale(), {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function tamSekmeSirasi() {
  return [...state.data.settings.tabOrder, "profile"];
}

function herhangiBirModalAcikMi() {
  return Boolean(document.querySelector(".modal-backdrop:not([hidden])"));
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

// ==================== PASTEL MİNİ DİALOG MOTORU ====================
function dialoguKapat(sonuc) {
  dialogModal.hidden = true;
  if (dialogChoiceActions) {
    dialogChoiceActions.innerHTML = "";
    dialogChoiceActions.hidden = true;
  }
  if (dialogStandardActions) {
    dialogStandardActions.hidden = false;
  }
  if (activeDialogResolver) {
    const resolve = activeDialogResolver;
    activeDialogResolver = null;
    resolve(sonuc);
  }
}

function dialogIptalDegeri() {
  return activeDialogMode === "prompt" || activeDialogMode === "choice" ? null : false;
}

function pastelDialogAc({ mode, title, message, defaultValue = "", inputType = "text", options = [] }) {
  return new Promise((resolve) => {
    activeDialogResolver = resolve;
    activeDialogMode = mode;
    dialogTitleEl.textContent = title || APP_BRAND_NAME;
    dialogMessageEl.textContent = message || "";
    dialogMessageEl.hidden = !message;

    if (dialogChoiceActions) {
      dialogChoiceActions.innerHTML = "";
      dialogChoiceActions.hidden = mode !== "choice";
    }
    if (dialogStandardActions) {
      dialogStandardActions.hidden = mode === "choice";
    }

    if (mode === "choice") {
      dialogInput.hidden = true;
      options.forEach((opt) => {
        const btn = document.createElement("button");
        btn.type = "button";
        const stil = opt.variant || opt.tone || "primary";
        const cls =
          stil === "danger"
            ? "btn-danger"
            : stil === "ghost" || stil === "secondary"
            ? "btn-secondary"
            : "btn-primary btn-todo";
        btn.className = `${cls} dialog-choice-btn`;
        btn.textContent = opt.label;
        btn.addEventListener("click", () => dialoguKapat(opt.value));
        dialogChoiceActions.appendChild(btn);
      });
    } else if (mode === "prompt") {
      dialogInput.hidden = false;
      dialogInput.type = inputType;
      dialogInput.step = inputType === "number" ? "any" : "";
      dialogInput.inputMode = inputType === "number" ? "decimal" : "text";
      dialogInput.value = defaultValue;
      dialogCancelBtn.hidden = false;
    } else if (mode === "confirm") {
      dialogInput.hidden = true;
      dialogCancelBtn.hidden = false;
    } else {
      dialogInput.hidden = true;
      dialogCancelBtn.hidden = true;
    }

    dialogModal.hidden = false;
    if (mode === "prompt") {
      dialogInput.focus();
      dialogInput.select();
    } else if (mode === "choice") {
      const ilkBtn = dialogChoiceActions?.querySelector("button");
      if (ilkBtn) ilkBtn.focus();
    } else {
      dialogOkBtn.focus();
    }
  });
}

function pastelPrompt(opts) {
  return pastelDialogAc({ mode: "prompt", ...opts });
}

function pastelConfirm(opts) {
  return pastelDialogAc({ mode: "confirm", ...opts });
}

function pastelChoice(opts) {
  return pastelDialogAc({ mode: "choice", ...opts });
}

function pastelAlert(opts) {
  return pastelDialogAc({ mode: "alert", ...opts });
}

// Varsayılan liste adı seçili dile göre görünür; kullanıcı adını değiştirdiyse kendi adını korur
function listeGorunenAdi(liste) {
  if (liste.defaultKey) {
    return t(aktifDil(), `shopping.defaultLists.${liste.defaultKey}`);
  }
  return liste.name;
}

function aktifAlisverisListesi() {
  const listeler = state.data.shoppingLists;
  let bulunan = listeler.find((l) => l.id === state.activeShoppingListId);
  if (!bulunan) {
    bulunan = listeler[0];
    state.activeShoppingListId = bulunan.id;
  }
  return bulunan;
}

// Saf, yan etkisiz veri doğrulama ve eski kayıt geçiş (migration) yardımcısı (M-05)
function veriyiNormalizeEt(cozulmus) {
  if (!cozulmus || typeof cozulmus !== "object") {
    throw new Error("Geçersiz veri yapısı");
  }
  const kayitliAyarlar = cozulmus.settings || {};

  const gecerliSira = Array.isArray(kayitliAyarlar.tabOrder)
    ? kayitliAyarlar.tabOrder.filter((id) => VARSAYILAN_SEKME_SIRASI.includes(id))
    : [];
  VARSAYILAN_SEKME_SIRASI.forEach((id) => {
    if (!gecerliSira.includes(id)) gecerliSira.push(id);
  });

  // Özel alışveriş listeleri (eski kayıtlar ve yanlışlıkla silinen defaultKey'ler için onarım)
  const rawLists =
    Array.isArray(cozulmus.shoppingLists) && cozulmus.shoppingLists.length > 0
      ? cozulmus.shoppingLists
      : varsayilanAlisverisListeleri();

  const varsayilanIdEslesme = {
    "sl-market": "market",
    "sl-books": "books",
    "sl-care": "care",
  };

  const shoppingLists = rawLists.map((l) => {
    let defaultKey = l.defaultKey;
    if (!defaultKey && varsayilanIdEslesme[l.id]) {
      const adayKey = varsayilanIdEslesme[l.id];
      const tumDillerdekiAdlar = LANGUAGES.map((d) =>
        t(d.code, `shopping.defaultLists.${adayKey}`).toLocaleLowerCase()
      );
      if (tumDillerdekiAdlar.includes((l.name || "").trim().toLocaleLowerCase())) {
        defaultKey = adayKey;
      }
    }
    const temiz = {
      ...l,
      groceryMode:
        typeof l.groceryMode === "boolean" ? l.groceryMode : defaultKey === "market",
    };
    if (defaultKey) temiz.defaultKey = defaultKey;
    return temiz;
  });

  const gecerliDil = LANGUAGES.some((l) => l.code === kayitliAyarlar.language)
    ? kayitliAyarlar.language
    : detectBrowserLanguage();
  const dilLocale = (LANGUAGES.find((l) => l.code === gecerliDil) || LANGUAGES[0]).locale;

  const ilkListeId = shoppingLists[0].id;
  const rawShopping = Array.isArray(cozulmus.shopping) ? cozulmus.shopping : [];
  const shopping = rawShopping.map((item) => ({
    ...item,
    listId: shoppingLists.some((l) => l.id === item.listId) ? item.listId : ilkListeId,
    category: item.category || detectShoppingCategory(item.name, dilLocale),
  }));

  return {
    todos: Array.isArray(cozulmus.todos) ? cozulmus.todos : [],
    shoppingLists,
    shopping,
    notes: Array.isArray(cozulmus.notes) ? cozulmus.notes : [],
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

function verileriKaydet() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
    depolamaUyarisiGosterildi = false;
  } catch (hata) {
    console.warn("Veriler kaydedilemedi:", hata);
    if (
      !depolamaUyarisiGosterildi &&
      (hata?.name === "QuotaExceededError" || hata?.code === 22)
    ) {
      depolamaUyarisiGosterildi = true;
      const lang = aktifDil();
      pastelAlert({
        title: APP_BRAND_NAME,
        message: t(lang, "backup.storageQuotaError"),
      });
    }
  }
}

// ==================== TEMA, DİL VE SEKME YÖNETİMİ ====================

const THEME_STATUS_COLORS = {
  day: "#f6f2ea",
  night: "#1c1b18",
  spring: "#F7FCFA",
  summer: "#FBF1DD",
  autumn: "#F5EADB",
  winter: "#FDF6F2",
};

let sonTemaImzasi = null;
let sonUygulananDil = null;

function temayiUygula(zorla = false) {
  let tema = state.previewThemeId
    ? temayiNormalizeEt(state.previewThemeId)
    : temayiNormalizeEt(state.data.settings.theme);

  if (!state.previewThemeId && typeof isThemeUnlocked === "function" && !isThemeUnlocked(tema)) {
    tema = "day";
  }

  const fontSize = state.data.settings.fontSize || "normal";
  const koyuMu = typeof temaKoyuMu === "function" ? temaKoyuMu(tema) : tema === "night";
  const temaImza = `${tema}|${fontSize}|${koyuMu ? 1 : 0}`;
  if (!zorla && temaImza === sonTemaImzasi) return;
  sonTemaImzasi = temaImza;

  const koyuDeger = koyuMu ? "true" : "false";
  document.documentElement.dataset.dark = koyuDeger;
  document.body.dataset.dark = koyuDeger;
  document.body.style.removeProperty("background-color");
  appShell.dataset.dark = koyuDeger;
  document.body.dataset.theme = tema;
  appShell.dataset.theme = tema;
  document.documentElement.dataset.fontSize = fontSize;
  const metaTheme = document.getElementById("meta-theme-color");
  let dinamikBg = null;
  if (typeof dinamikTemaUygula === "function") {
    dinamikBg = dinamikTemaUygula(tema, metaTheme);
  }
  if (!dinamikBg && metaTheme) {
    metaTheme.setAttribute("content", THEME_STATUS_COLORS[tema] || "#f6f2ea");
  }
}

function diliUygula(zorla = false) {
  const lang = aktifDil();
  if (!zorla && lang === sonUygulananDil) return;
  sonUygulananDil = lang;

  document.documentElement.lang = lang;
  document.title = t(lang, "pageTitle", { brand: APP_BRAND_NAME });
  if (appVersionFooter) {
    appVersionFooter.textContent = `${APP_BRAND_NAME} · v${APP_VERSION}`;
  }

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(lang, el.dataset.i18n);
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t(lang, el.dataset.i18nPlaceholder);
  });

  const langInfo = LANGUAGES.find((l) => l.code === lang);
  quickLangBtn.textContent = langInfo ? langInfo.short : "TR";
  quickLangBtn.title = t(lang, "profile.languageLabel");
  headerAvatarBtn.title = t(lang, "tabs.profile");
  editActiveListBtn.title = t(lang, "shopping.renameListBtn");
  if (shoppingShareBtn) {
    shoppingShareBtn.title = t(lang, "shopping.shareListBtn");
    shoppingShareBtn.textContent = `📋 ${t(lang, "shopping.copyBtn")}`;
  }
  shoppingShowListsBtn.textContent = `▾ ${t(lang, "shopping.showListsChip")}`;
  if (state.previewThemeId) {
    temaOnizlemeMetniniGuncelle();
  }
}

function sekmeyeGec(sekmeId) {
  if (!tabPanels[sekmeId]) return;
  state.activeTab = sekmeId;
  state.searchQuery = "";
  searchInput.value = "";
  appShell.dataset.activeTab = sekmeId;

  // Seçenek A: Alışveriş'e geçince alt çubuk otomatik alışveriş listelerine dönüşür
  state.shoppingSubBarOpen = sekmeId === "shopping";

  Object.entries(tabPanels).forEach(([id, panel]) => {
    const aktifMi = id === sekmeId;
    panel.hidden = !aktifMi;
    panel.classList.toggle("is-active", aktifMi);
  });

  const aramaVar =
    sekmeId === "todo" ||
    sekmeId === "shopping" ||
    sekmeId === "notes" ||
    (sekmeId === "budget" && Boolean(budgetUI.selectedMonthKey));
  searchBox.hidden = !aramaVar;

  ekraniGuncelle();

  const aktifBtn = bottomNav.querySelector(".is-active");
  if (aktifBtn) {
    aktifBtn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }
}

function akilliSiralamaUygula(sekmeId) {
  if (!state.data.settings.autoSortTabs) return;
  if (!VARSAYILAN_SEKME_SIRASI.includes(sekmeId)) return;

  const yeniSira = state.data.settings.tabOrder.filter((id) => id !== sekmeId);
  yeniSira.unshift(sekmeId);
  state.data.settings.tabOrder = yeniSira;
}

// ==================== EKRANI GÜNCELLEME (RENDER) ====================

let bildirimSyncZamanlayici = null;
let sonBildirimImzasi = null;
function bildirimSenkronunuPlanla(zorla = false) {
  if (typeof takvimBildirimleriniSenkronizeEt !== "function") return;
  const lang = aktifDil();
  const yeniImza =
    typeof bildirimImzasiUret === "function"
      ? bildirimImzasiUret(state.data.todos, lang)
      : null;
  if (!zorla && yeniImza !== null && yeniImza === sonBildirimImzasi) {
    return;
  }
  sonBildirimImzasi = yeniImza;
  clearTimeout(bildirimSyncZamanlayici);
  bildirimSyncZamanlayici = setTimeout(() => {
    takvimBildirimleriniSenkronizeEt(state.data.todos, aktifDil());
  }, 120);
}

function ekraniGuncelle({ full = false } = {}) {
  verileriKaydet();
  temayiUygula(full);
  diliUygula(full);
  ustBilgiyiGuncelle();
  altMenuyuCiz();

  // M-14: Yalnızca aktif sekmeyi çiz (binlerce kayıtta bile akıcı performans)
  if (state.activeTab === "todo") {
    yapilacaklariCiz();
  } else if (state.activeTab === "shopping") {
    alisverisiCiz();
  } else if (state.activeTab === "notes") {
    notlariCiz();
  } else if (state.activeTab === "budget") {
    butceEkraniniCiz();
  } else if (state.activeTab === "profile") {
    profilEkraniniCiz();
  }

  bildirimSenkronunuPlanla();
}

function ustBilgiyiGuncelle() {
  const lang = aktifDil();
  const { userName, avatar } = state.data.settings;

  headerAvatar.textContent = avatar || "🦌";
  appBrandTitle.textContent = userName.trim()
    ? t(lang, "greetingWithName", { name: userName.trim() })
    : APP_BRAND_NAME;

  const bekleyenGorev = state.data.todos.filter((item) => !item.done).length;
  const toplamNot = state.data.notes.length;

  if (state.activeTab === "todo") {
    headerSubtitle.textContent =
      bekleyenGorev > 0
        ? t(lang, "subtitles.todoWaiting", { count: bekleyenGorev })
        : t(lang, "subtitles.todoAllDone");
    searchInput.placeholder = t(lang, "searchPlaceholders.todo");
  } else if (state.activeTab === "shopping") {
    const liste = aktifAlisverisListesi();
    const kalan = state.data.shopping.filter(
      (item) => item.listId === liste.id && !item.bought
    ).length;
    const durumMetni =
      kalan > 0
        ? t(lang, "subtitles.shoppingWaiting", { count: kalan })
        : t(lang, "subtitles.shoppingAllDone");
    headerSubtitle.textContent = `${listeGorunenAdi(liste)} · ${durumMetni}`;
    searchInput.placeholder = t(lang, "searchPlaceholders.shopping");
  } else if (state.activeTab === "notes") {
    headerSubtitle.textContent =
      toplamNot > 0
        ? t(lang, "subtitles.notesCount", { count: toplamNot })
        : t(lang, "subtitles.notesEmpty");
    searchInput.placeholder = t(lang, "searchPlaceholders.notes");
  } else if (state.activeTab === "budget") {
    if (typeof butceKilitliMi === "function" && butceKilitliMi(state.data.settings)) {
      headerSubtitle.textContent = `🔒 ${t(lang, "budgetLock.enterPinTitle")}`;
    } else if (budgetUI.selectedMonthKey) {
      const s = hesaplaAyOzeti(budgetUI.selectedMonthKey);
      const etiket = s.remainingBalance < 0 ? t(lang, "budget.deficit") : t(lang, "budget.balance");
      headerSubtitle.textContent = `${ayEtiketi(budgetUI.selectedMonthKey)} · ${etiket}: ${paraFormatla(s.remainingBalance)}`;
      searchInput.placeholder = t(lang, "searchPlaceholders.budget");
    } else {
      headerSubtitle.textContent = t(lang, "budget.monthsSubtitle");
    }
  } else {
    headerSubtitle.textContent = t(lang, "subtitles.profileSubtitle");
  }
}

// SEÇENEK A: Alışverişteyken alt çubuk özel listelere dönüşür; [⌂] ile ana menüye döner
function altMenuyuCiz() {
  const lang = aktifDil();
  bottomNav.innerHTML = "";

  if (state.activeTab === "shopping" && state.shoppingSubBarOpen) {
    bottomNav.classList.add("is-shopping-mode");

    // Sol tuş: Ana Menüye dön
    const homeBtn = document.createElement("button");
    homeBtn.type = "button";
    homeBtn.className = "nav-home-btn";
    homeBtn.textContent = "⌂";
    homeBtn.title = t(lang, "shopping.homeMenuTitle");
    homeBtn.setAttribute("aria-label", t(lang, "shopping.homeMenuTitle"));
    homeBtn.addEventListener("click", () => {
      state.shoppingSubBarOpen = false;
      ekraniGuncelle();
    });

    // Orta alan: Yatay kaydırılabilir özel alışveriş listeleri (fare tekerleğiyle de kayar)
    const scrollWrap = document.createElement("div");
    scrollWrap.className = "nav-sublists-scroll";
    scrollWrap.addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        scrollWrap.scrollLeft += e.deltaY;
      }
    }, { passive: false });

    const aktifListe = aktifAlisverisListesi();
    state.data.shoppingLists.forEach((liste) => {
      const kalan = state.data.shopping.filter(
        (u) => u.listId === liste.id && !u.bought
      ).length;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `sublist-btn ${liste.id === aktifListe.id ? "is-active" : ""}`;

      const iconSpan = document.createElement("span");
      iconSpan.textContent = liste.icon || "🛒";

      const nameSpan = document.createElement("span");
      nameSpan.textContent = listeGorunenAdi(liste);

      btn.append(iconSpan, nameSpan);

      if (kalan > 0) {
        const countSpan = document.createElement("span");
        countSpan.className = "sublist-count";
        countSpan.textContent = kalan > 99 ? "99+" : String(kalan);
        btn.appendChild(countSpan);
      }

      btn.addEventListener("click", () => {
        state.activeShoppingListId = liste.id;
        ekraniGuncelle();
        const secili = bottomNav.querySelector(".sublist-btn.is-active");
        if (secili) {
          secili.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        }
      });

      scrollWrap.appendChild(btn);
    });

    // Sağ tuş: [+] Yeni Alışveriş Listesi ekle (Ücretsiz 3 liste; 4. ve sonrası NokoNotes Plus)
    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "nav-add-list-btn";
    addBtn.textContent = "+";
    addBtn.title = t(lang, "shopping.addListTitle");
    addBtn.setAttribute("aria-label", t(lang, "shopping.addListTitle"));
    const plusSistemiAcik = typeof isPlusSystemEnabled !== "function" || isPlusSystemEnabled();
    const limitAsildi =
      typeof canAddMore === "function" &&
      !canAddMore("shoppingLists", state.data.shoppingLists.length);
    if (limitAsildi && !plusSistemiAcik) {
      addBtn.hidden = true;
    }
    addBtn.addEventListener("click", () => {
      if (
        typeof canAddMore === "function" &&
        !canAddMore("shoppingLists", state.data.shoppingLists.length)
      ) {
        if (plusSistemiAcik) plusPenceresiniAc(null);
        return;
      }
      listePenceresiniAc(null);
    });

    bottomNav.append(homeBtn, scrollWrap, addBtn);
    return;
  }

  // Normal 5 sekmeli ana menü
  bottomNav.classList.remove("is-shopping-mode");
  const sayaclar = {
    todo: state.data.todos.filter((item) => !item.done).length,
    shopping: state.data.shopping.filter((item) => !item.bought).length,
    notes: state.data.notes.length,
    budget: 0,
    profile: 0,
  };

  tamSekmeSirasi().forEach((tabId) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `nav-btn ${state.activeTab === tabId ? "is-active" : ""}`;
    btn.dataset.tab = tabId;

    const iconWrap = document.createElement("span");
    iconWrap.className = "nav-icon-wrap";
    iconWrap.innerHTML = TAB_ICONS[tabId] || "";

    const count = sayaclar[tabId] || 0;
    if (count > 0) {
      const badge = document.createElement("span");
      badge.className = "nav-badge";
      badge.textContent = count > 99 ? "99+" : String(count);
      iconWrap.appendChild(badge);
    }

    const label = document.createElement("span");
    label.className = "nav-label";
    label.textContent = t(lang, `tabs.${tabId}`);

    btn.append(iconWrap, label);
    btn.addEventListener("click", () => sekmeyeGec(tabId));
    bottomNav.appendChild(btn);
  });
}

// --- 1. Yapılacaklar + Mini Cep Takvimi ---
function hatirlatmaEtiketiGetir(lang, dakika) {
  if (dakika === 0) return t(lang, "reminders.remind0");
  if (dakika === 15) return t(lang, "reminders.remind15");
  if (dakika === 60) return t(lang, "reminders.remind60");
  if (dakika === 1440) return t(lang, "reminders.remind1440");
  return "";
}

function tekrarEtiketiGetir(lang, repeat) {
  if (repeat === "daily") return t(lang, "reminders.repeatDaily");
  if (repeat === "weekly") return t(lang, "reminders.repeatWeekly");
  if (repeat === "monthly") return t(lang, "reminders.repeatMonthly");
  if (repeat === "yearly") return t(lang, "reminders.repeatYearly");
  return "";
}

async function gorevSil(gorev) {
  const lang = aktifDil();
  if (gorev.seriesId && typeof takvimKaydiSil === "function") {
    const secim = await pastelChoice({
      title: t(lang, "reminders.deleteScopeTitle"),
      message: t(lang, "reminders.deleteScopeMsg"),
      options: [
        { value: "single", label: t(lang, "reminders.deleteOnlyThis"), tone: "secondary" },
        { value: "month", label: t(lang, "reminders.deleteThisMonth"), tone: "secondary" },
        { value: "all", label: t(lang, "reminders.deleteAll"), tone: "danger" },
      ],
    });
    if (!secim) return false;
    state.data.todos = takvimKaydiSil(state.data.todos, gorev.id, secim);
    ekraniGuncelle();
    return true;
  }

  state.data.todos = state.data.todos.filter((item) => item.id !== gorev.id);
  ekraniGuncelle();
  return true;
}

function gorevKartiOlustur(gorev, suruklenebilir = true) {
  const lang = aktifDil();
  const li = document.createElement("li");
  li.className = `list-card ${gorev.done ? "is-done" : ""}`;
  if (gorev.color) {
    li.dataset.todoColor = gorev.color;
  }
  if (suruklenebilir) {
    li.dataset.reorderId = gorev.id;
  }

  const toggleGorev = () => {
    gorev.done = !gorev.done;
    ekraniGuncelle();
  };

  if (suruklenebilir) {
    const handle = document.createElement("span");
    handle.className = "drag-handle";
    handle.textContent = "⋮⋮";
    handle.title = t(lang, "common.dragReorderTitle");
    handle.setAttribute("aria-label", t(lang, "common.dragReorderTitle"));
    li.appendChild(handle);
  }

  const checkBtn = document.createElement("button");
  checkBtn.type = "button";
  checkBtn.className = "check-btn";
  checkBtn.textContent = "✓";
  checkBtn.addEventListener("click", toggleGorev);

  const body = document.createElement("div");
  body.className = "item-body is-todo-body";
  body.addEventListener("click", toggleGorev);

  const textSpan = document.createElement("span");
  textSpan.className = "item-text";
  textSpan.textContent = gorev.text;
  body.appendChild(textSpan);

  // Takvim saat, bildirim, tekrar ve son-tekrar yenileme rozetleri (2. satırda temiz dizilim)
  const hasRemind = gorev.time && gorev.remindBefore !== null && gorev.remindBefore !== undefined;
  const hasRepeat = gorev.repeat && gorev.repeat !== "none";
  const isLastRepeat = Boolean(gorev.isLastInSeries && hasRepeat);
  if (gorev.time || hasRemind || hasRepeat || isLastRepeat) {
    const metaRow = document.createElement("div");
    metaRow.className = "todo-meta-row";
    if (gorev.time) {
      const chip = document.createElement("span");
      chip.className = "todo-meta-chip";
      chip.textContent = `⏰ ${gorev.time}`;
      metaRow.appendChild(chip);
    }
    if (hasRemind) {
      const chip = document.createElement("span");
      chip.className = "todo-meta-chip is-alarm";
      chip.textContent = `🔔 ${hatirlatmaEtiketiGetir(lang, Number(gorev.remindBefore))}`;
      metaRow.appendChild(chip);
    }
    if (hasRepeat) {
      const chip = document.createElement("span");
      chip.className = "todo-meta-chip is-repeat";
      chip.textContent = `🔁 ${tekrarEtiketiGetir(lang, gorev.repeat)}`;
      metaRow.appendChild(chip);
    }
    if (isLastRepeat) {
      const chip = document.createElement("span");
      chip.className = "todo-meta-chip is-last-repeat";
      chip.textContent = t(lang, "reminders.lastInSeriesBadge");
      metaRow.appendChild(chip);
    }
    body.appendChild(metaRow);
  }

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "edit-mini-btn";
  editBtn.textContent = "✎";
  editBtn.addEventListener("click", () => {
    if (gorev.date) {
      takvimKaydiPenceresiniAc(gorev);
      return;
    }
    gorevDuzenlePenceresiniAc(gorev);
  });

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "delete-btn";
  deleteBtn.textContent = "✕";
  deleteBtn.addEventListener("click", () => gorevSil(gorev));

  li.append(checkBtn, body, editBtn, deleteBtn);
  return li;
}

function yapilacaklariCiz() {
  const lang = aktifDil();

  todoModeButtons.forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.todoMode === state.todoMode);
  });

  const takvimModu = state.todoMode === "calendar";
  todoListView.hidden = takvimModu;
  todoCalendarView.hidden = !takvimModu;

  if (takvimModu) {
    miniTakvimiCiz();
    return;
  }

  // Bugün takvimde kayıt varsa ana listede hem özet hem hızlı tik kutuları göster
  const bugun = bugunISO();
  const bugunKayitlari = state.data.todos.filter((g) => g.date === bugun);
  const bugunBekleyen = bugunKayitlari.filter((g) => !g.done).length;
  if (bugunKayitlari.length > 0) {
    todoTodayBanner.hidden = false;
    const ok = state.todayDrawerOpen ? "▾" : "▸";
    todoTodayBanner.textContent = `${t(lang, "todo.todayBanner", { count: bugunBekleyen || bugunKayitlari.length })} ${ok}`;
    if (todoTodayDrawer && todoTodayList) {
      todoTodayDrawer.hidden = !state.todayDrawerOpen;
      todoTodayList.innerHTML = "";
      bugunKayitlari.forEach((g) => todoTodayList.appendChild(gorevKartiOlustur(g, false)));
    }
  } else {
    todoTodayBanner.hidden = true;
    if (todoTodayDrawer) todoTodayDrawer.hidden = true;
  }

  const arama = kucukHarf(state.searchQuery);
  const genelGorevler = state.data.todos.filter((item) => !item.date);
  const tamamlananSayisi = genelGorevler.filter((item) => item.done).length;
  todoClearDoneBtn.hidden = tamamlananSayisi === 0;

  const filtrelenmis = genelGorevler.filter((gorev) => {
    if (state.todoFilter === "active" && gorev.done) return false;
    if (state.todoFilter === "done" && !gorev.done) return false;
    if (state.todoColorFilter !== "all" && (gorev.color || "") !== state.todoColorFilter) return false;
    if (arama && !kucukHarf(gorev.text).includes(arama)) return false;
    return true;
  });

  todoList.innerHTML = "";
  todoEmpty.hidden = filtrelenmis.length > 0;
  filtrelenmis.forEach((gorev) => todoList.appendChild(gorevKartiOlustur(gorev)));
}

function miniTakvimiCiz() {
  const lang = aktifDil();
  const [y, m] = state.calMonthKey.split("-").map(Number);
  const bugun = bugunISO();

  calMonthLabel.textContent = ayEtiketi(state.calMonthKey);

  // Haftanın günleri (seçili dilde)
  const gunler = t(lang, "todo.weekdays");
  calWeekdaysEl.innerHTML = "";
  (Array.isArray(gunler) ? gunler : ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]).forEach((g) => {
    const span = document.createElement("span");
    span.className = "cal-weekday";
    span.textContent = g;
    calWeekdaysEl.appendChild(span);
  });

  // Bu ayda hangi günlerde kayıt var?
  const kayitliGunler = new Set(
    state.data.todos
      .filter((item) => item.date && item.date.startsWith(state.calMonthKey))
      .map((item) => item.date)
  );

  // Haftanın ilk günü (English US: Pazar [0], diğer tüm diller: Pazartesi [1])
  const dilMeta = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];
  const haftaBaslangic = dilMeta.weekStart ?? 1;
  const ilkGun = new Date(y, m - 1, 1);
  const baslangicBosluk = haftaBaslangic === 0 ? ilkGun.getDay() : (ilkGun.getDay() + 6) % 7;
  const aydakiGunSayisi = new Date(y, m, 0).getDate();

  calDaysGrid.innerHTML = "";
  for (let i = 0; i < baslangicBosluk; i++) {
    calDaysGrid.appendChild(document.createElement("span"));
  }

  for (let day = 1; day <= aydakiGunSayisi; day++) {
    const iso = `${state.calMonthKey}-${String(day).padStart(2, "0")}`;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `cal-day-btn ${iso === bugun ? "is-today" : ""} ${iso === state.calSelectedDate ? "is-selected" : ""}`;

    const num = document.createElement("span");
    num.textContent = String(day);
    btn.appendChild(num);

    if (kayitliGunler.has(iso)) {
      const dot = document.createElement("span");
      dot.className = "cal-day-dot";
      btn.appendChild(dot);
    }

    btn.addEventListener("click", () => {
      state.calSelectedDate = iso;
      miniTakvimiCiz();
    });
    calDaysGrid.appendChild(btn);
  }

  // Seçili günün kısa listesi
  const [sy, sm, sd] = state.calSelectedDate.split("-").map(Number);
  const seciliTarihMetni = new Date(sy, sm - 1, sd).toLocaleDateString(aktifLocale(), {
    day: "numeric",
    month: "long",
    weekday: "short",
  });
  calSelectedDateLabel.textContent = seciliTarihMetni;
  calDayInput.placeholder = t(lang, "todo.dayPlaceholder", { date: tarihEtiketi(state.calSelectedDate) });

  const arama = kucukHarf(state.searchQuery);
  const gunKayitlari = state.data.todos.filter((item) => {
    if (item.date !== state.calSelectedDate) return false;
    if (arama && !kucukHarf(item.text).includes(arama)) return false;
    return true;
  });

  // Saatli kayıtları kronolojik sırada üstte göster; saatsizlerin sırasını koru
  const saatliler = gunKayitlari
    .filter((g) => Boolean(g.time))
    .sort((a, b) => String(a.time).localeCompare(String(b.time)));
  const saatsizler = gunKayitlari.filter((g) => !g.time);
  const siraliGunKayitlari = [...saatliler, ...saatsizler];

  if (calAddDetailedBtn) {
    calAddDetailedBtn.hidden =
      typeof isPlusSystemEnabled === "function" && !isPlusSystemEnabled();
  }

  calDayList.innerHTML = "";
  calDayEmpty.hidden = siraliGunKayitlari.length > 0;
  siraliGunKayitlari.forEach((gorev) => calDayList.appendChild(gorevKartiOlustur(gorev)));
}

// --- 2. Akıllı Alışveriş ---
function alisverisPlaceholder(liste, lang) {
  if (liste.defaultKey === "books") return t(lang, "shopping.bookPlaceholder");
  if (liste.defaultKey === "care") return t(lang, "shopping.carePlaceholder");
  if (liste.defaultKey === "market" || liste.groceryMode) {
    return t(lang, "shopping.namePlaceholder");
  }
  return t(lang, "shopping.genericPlaceholder", { list: listeGorunenAdi(liste) });
}

function birimSeciciyiDoldur(selectEl, lang, seciliBirim) {
  if (!selectEl) return;
  const gruplar = getShoppingUnitGroups(lang);
  const tumKodlar = [...gruplar.primary, ...gruplar.secondary];
  const mevcutDeger = seciliBirim || selectEl.value || "pcs";
  const gecerliBirim = tumKodlar.includes(mevcutDeger) ? mevcutDeger : "pcs";
  selectEl.innerHTML = "";

  gruplar.primary.forEach((kod) => {
    const opt = document.createElement("option");
    opt.value = kod;
    opt.textContent = t(lang, `shopping.units.${kod}`);
    selectEl.appendChild(opt);
  });

  if (gruplar.secondary.length > 0) {
    const grp = document.createElement("optgroup");
    grp.label = "────────";
    gruplar.secondary.forEach((kod) => {
      const opt = document.createElement("option");
      opt.value = kod;
      opt.textContent = t(lang, `shopping.units.${kod}`);
      grp.appendChild(opt);
    });
    selectEl.appendChild(grp);
  }

  selectEl.value = gecerliBirim;
}

function alisverisOnerileriniGuncelle(zorlaGoster = false) {
  if (!shoppingSuggestionsEl) return;
  const lang = aktifDil();
  const liste = aktifAlisverisListesi();
  const aranan = kucukHarf(shoppingNameInput.value);

  if (!aranan && !zorlaGoster) {
    shoppingSuggestionsEl.hidden = true;
    shoppingSuggestionsEl.innerHTML = "";
    return;
  }

  // Kullanıcının daha önce eklediği ürünler + (market modunda) temel ürünler
  const havuz = [];
  const gorulen = new Set();
  const ekle = (ad) => {
    const temiz = temizleUrunAdi(ad);
    if (!temiz) return;
    const anahtar = kucukHarf(temiz);
    if (gorulen.has(anahtar)) return;
    gorulen.add(anahtar);
    havuz.push(temiz);
  };

  state.data.shopping
    .filter((s) => s.listId === liste.id)
    .forEach((s) => ekle(s.name));

  if (liste.groceryMode) {
    const ortak = COMMON_GROCERY_SUGGESTIONS[lang] || COMMON_GROCERY_SUGGESTIONS.tr;
    ortak.forEach(ekle);
  }

  const eslesen = havuz
    .filter((ad) => {
      const k = kucukHarf(ad);
      if (!aranan) return true;
      return k.includes(aranan) && k !== aranan;
    })
    .slice(0, 6);

  shoppingSuggestionsEl.innerHTML = "";
  if (eslesen.length === 0) {
    shoppingSuggestionsEl.hidden = true;
    return;
  }

  eslesen.forEach((ad) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "shop-suggest-chip";
    const meta = liste.groceryMode ? getCategoryMeta(detectShoppingCategory(ad, aktifLocale())) : null;
    chip.textContent = meta && meta.id !== "other" ? `${meta.icon} ${ad}` : ad;
    chip.addEventListener("mousedown", (e) => {
      e.preventDefault(); // Input focus kaybolmasın
      shoppingNameInput.value = ad;
      shoppingSuggestionsEl.hidden = true;
      shoppingNameInput.focus();
    });
    shoppingSuggestionsEl.appendChild(chip);
  });
  shoppingSuggestionsEl.hidden = false;
}

async function alisverisListesiniPaylas() {
  const lang = aktifDil();
  const liste = aktifAlisverisListesi();
  const marketModu = Boolean(liste.groceryMode);
  const alinacaklar = state.data.shopping.filter((s) => s.listId === liste.id && !s.bought);

  if (alinacaklar.length === 0) {
    await pastelAlert({
      title: listeGorunenAdi(liste),
      message: t(lang, "shopping.shareEmpty"),
    });
    return;
  }

  const satirlar = [`${liste.icon || "🛒"} ${listeGorunenAdi(liste)} (${APP_BRAND_NAME})`];
  const gruplu = marketModu && Boolean(liste.grouped || liste.autoGroup);

  const satirYaz = (u) => {
    const mik = marketModu ? alisverisMiktarMetni(u, lang) : "";
    return mik ? `☐ ${u.name} (${mik})` : `☐ ${u.name}`;
  };

  if (gruplu) {
    SHOPPING_CATEGORIES.forEach((cat) => {
      const grp = alinacaklar.filter((u) => (u.category || "other") === cat.id);
      if (grp.length === 0) return;
      satirlar.push("");
      satirlar.push(`${cat.icon} ${t(lang, `shopping.categories.${cat.id}`)}`);
      grp.forEach((u) => satirlar.push(satirYaz(u)));
    });
  } else {
    satirlar.push("");
    alinacaklar.forEach((u) => satirlar.push(satirYaz(u)));
  }

  const metin = satirlar.join("\n");
  await panoyaKopyala(metin);
  if (shoppingShareBtn) {
    shoppingShareBtn.textContent = `📋 ${t(lang, "shopping.copiedBtn")}`;
    setTimeout(() => {
      if (shoppingShareBtn) {
        shoppingShareBtn.textContent = `📋 ${t(aktifDil(), "shopping.copyBtn")}`;
      }
    }, 1500);
  }
}

function alisverisMiktarMetni(urun, lang) {
  if (typeof urun.qtyVal === "number" && urun.qtyVal > 0 && urun.qtyUnit) {
    const yuvarlak = Math.round(urun.qtyVal * 100) / 100;
    const sayiStr = yuvarlak.toLocaleString(aktifLocale(), {
      minimumFractionDigits: yuvarlak % 1 === 0 ? 0 : 1,
      maximumFractionDigits: 2,
    });
    const birimEtiket = t(lang, `shopping.units.${urun.qtyUnit}`);
    return lang === "ja" ? `${sayiStr}${birimEtiket}` : `${sayiStr} ${birimEtiket}`;
  }
  return (urun.qty || "").trim();
}

function alisverisKartiOlustur(urun, lang, marketModu) {
  const li = document.createElement("li");
  li.className = `list-card is-shopping ${urun.bought ? "is-done" : ""}`;

  const toggleUrun = () => {
    urun.bought = !urun.bought;
    ekraniGuncelle();
  };

  const checkBtn = document.createElement("button");
  checkBtn.type = "button";
  checkBtn.className = "check-btn";
  checkBtn.textContent = "✓";
  checkBtn.addEventListener("click", toggleUrun);

  const body = document.createElement("div");
  body.className = "item-body";
  body.addEventListener("click", toggleUrun);

  const nameSpan = document.createElement("span");
  nameSpan.className = "item-text";
  nameSpan.textContent = urun.name;
  body.appendChild(nameSpan);

  const miktarGosterim = marketModu ? alisverisMiktarMetni(urun, lang) : "";
  if (miktarGosterim) {
    const qtyBadge = document.createElement("span");
    qtyBadge.className = "qty-badge";
    qtyBadge.textContent = miktarGosterim;
    body.appendChild(qtyBadge);
  }

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "edit-item-btn";
  editBtn.textContent = "✎";
  editBtn.title = t(lang, "shopping.editItemTitle");
  editBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    alisverisDuzenlePenceresiniAc(urun, marketModu);
  });

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "delete-btn";
  deleteBtn.textContent = "✕";
  deleteBtn.addEventListener("click", () => {
    state.data.shopping = state.data.shopping.filter((s) => s.id !== urun.id);
    ekraniGuncelle();
  });

  if (marketModu) {
    const catMeta = getCategoryMeta(urun.category);
    const catBtn = document.createElement("button");
    catBtn.type = "button";
    catBtn.className = "cat-chip-btn";
    catBtn.textContent = catMeta.icon;
    catBtn.title = `${t(lang, `shopping.categories.${catMeta.id}`)} · ${t(lang, "shopping.categoryTapHint")}`;
    catBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      kategoriPenceresiniAc(urun);
    });
    li.append(checkBtn, catBtn, body, editBtn, deleteBtn);
  } else {
    li.append(checkBtn, body, editBtn, deleteBtn);
  }

  return li;
}

function alisverisiCiz() {
  const lang = aktifDil();
  const liste = aktifAlisverisListesi();
  const marketModu = Boolean(liste.groceryMode);
  const arama = kucukHarf(state.searchQuery);

  // Aktif liste başlığı ve listeye özel giriş alanı (Market vs. Kitap/Bakım/Özel)
  activeListIconEl.textContent = liste.icon || "🛒";
  activeListNameEl.textContent = listeGorunenAdi(liste);
  shoppingEmptyIcon.textContent = liste.icon || "🛒";
  shoppingShowListsBtn.hidden = state.shoppingSubBarOpen;

  shoppingForm.classList.toggle("is-simple-mode", !marketModu);
  shoppingNameInput.placeholder = alisverisPlaceholder(liste, lang);
  birimSeciciyiDoldur(shoppingUnitSelect, lang, shoppingUnitSelect?.value || "pcs");
  shoppingSortBar.hidden = !marketModu;

  // Sıralama butonları durumu (sadece market modunda)
  const grupluMu = marketModu && Boolean(liste.grouped || liste.autoGroup);
  shoppingArrangeBtn.classList.toggle("is-active", grupluMu);
  shoppingArrangeBtn.textContent = grupluMu
    ? `↕ ${t(lang, "shopping.arrangedBtn")}`
    : `✨ ${t(lang, "shopping.arrangeBtn")}`;

  shoppingAutoSortBtn.classList.toggle("is-active", Boolean(liste.autoGroup));
  shoppingAutoSortBtn.textContent = `${liste.autoGroup ? "● " : ""}${t(lang, "shopping.autoSortBtn")}`;

  // Sadece aktif listeye ait ürünler
  const listeUrunleri = state.data.shopping.filter((u) => u.listId === liste.id);
  const toplam = listeUrunleri.length;
  const alinan = listeUrunleri.filter((u) => u.bought).length;

  shoppingProgressWrap.hidden = toplam === 0;
  shoppingClearBoughtBtn.hidden = alinan === 0;
  if (toplam > 0) {
    const yuzde = Math.round((alinan / toplam) * 100);
    shoppingProgressText.textContent = t(lang, "shopping.progress", {
      bought: alinan,
      total: toplam,
    });
    shoppingProgressFill.style.width = `${yuzde}%`;
  }

  const filtrelenmis = listeUrunleri.filter((urun) => {
    if (!arama) return true;
    const catLabel = t(lang, `shopping.categories.${urun.category || "other"}`);
    return (
      kucukHarf(urun.name).includes(arama) ||
      kucukHarf(urun.qty).includes(arama) ||
      (marketModu && kucukHarf(catLabel).includes(arama))
    );
  });

  shoppingListContainer.innerHTML = "";
  shoppingEmpty.hidden = filtrelenmis.length > 0;
  if (filtrelenmis.length === 0) return;

  const alinacaklar = filtrelenmis.filter((u) => !u.bought);
  const alinanlar = filtrelenmis.filter((u) => u.bought);

  if (grupluMu) {
    SHOPPING_CATEGORIES.forEach((cat) => {
      const grupUrunleri = alinacaklar.filter((u) => (u.category || "other") === cat.id);
      if (grupUrunleri.length === 0) return;

      const groupDiv = document.createElement("div");
      groupDiv.className = "aisle-group";

      const heading = document.createElement("div");
      heading.className = "aisle-heading";
      heading.textContent = `${cat.icon} ${t(lang, `shopping.categories.${cat.id}`)}`;

      const ul = document.createElement("ul");
      ul.className = "item-list";
      grupUrunleri.forEach((u) => ul.appendChild(alisverisKartiOlustur(u, lang, true)));

      groupDiv.append(heading, ul);
      shoppingListContainer.appendChild(groupDiv);
    });

    if (alinanlar.length > 0) {
      const boughtDiv = document.createElement("div");
      boughtDiv.className = "aisle-group is-bought-group";

      const heading = document.createElement("div");
      heading.className = "aisle-heading";
      heading.textContent = `✓ ${t(lang, "shopping.boughtGroupTitle")} (${alinanlar.length})`;

      const ul = document.createElement("ul");
      ul.className = "item-list";
      alinanlar.forEach((u) => ul.appendChild(alisverisKartiOlustur(u, lang, true)));

      boughtDiv.append(heading, ul);
      shoppingListContainer.appendChild(boughtDiv);
    }
  } else {
    const ul = document.createElement("ul");
    ul.className = "item-list";
    [...alinacaklar, ...alinanlar].forEach((u) =>
      ul.appendChild(alisverisKartiOlustur(u, lang, marketModu))
    );
    shoppingListContainer.appendChild(ul);
  }
}

// --- 3. Serbest Notlar (Sabitleme + Renk Filtresi) ---
function notlariCiz() {
  const lang = aktifDil();
  const arama = kucukHarf(state.searchQuery);

  noteFilterButtons.forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.noteFilter === state.noteColorFilter);
  });

  const filtrelenmis = state.data.notes
    .filter((not) => {
      if (state.noteColorFilter !== "all" && (not.color || "yellow") !== state.noteColorFilter) {
        return false;
      }
      if (!arama) return true;
      return kucukHarf(not.title).includes(arama) || kucukHarf(not.body).includes(arama);
    })
    .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));

  notesGrid.innerHTML = "";
  notesEmpty.hidden = filtrelenmis.length > 0;

  filtrelenmis.forEach((not) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "note-card";
    card.dataset.color = not.color || "yellow";
    card.dataset.reorderId = not.id;

    const head = document.createElement("div");
    head.className = "note-card-head";

    const titleEl = document.createElement("div");
    titleEl.className = "note-card-title";
    titleEl.textContent = not.title || t(lang, "notes.untitled");
    head.appendChild(titleEl);

    const actionsWrap = document.createElement("div");
    actionsWrap.className = "note-card-actions";
    if (not.pinned) {
      const pinEl = document.createElement("span");
      pinEl.className = "note-pin-mark";
      pinEl.textContent = "📌";
      actionsWrap.appendChild(pinEl);
    }
    const handle = document.createElement("span");
    handle.className = "drag-handle note-drag-handle";
    handle.textContent = "⋮⋮";
    handle.title = t(lang, "common.dragReorderTitle");
    handle.setAttribute("aria-label", t(lang, "common.dragReorderTitle"));
    handle.addEventListener("click", (ev) => ev.stopPropagation());
    actionsWrap.appendChild(handle);
    head.appendChild(actionsWrap);

    const bodyEl = document.createElement("div");
    bodyEl.className = "note-card-body";
    bodyEl.textContent = not.body || "";

    const dateEl = document.createElement("div");
    dateEl.className = "note-card-date";
    dateEl.textContent = not.updatedAt || "";

    card.append(head, bodyEl, dateEl);
    card.addEventListener("click", (ev) => {
      if (ev.target.closest(".drag-handle")) return;
      notPenceresiniAc(not);
    });
    notesGrid.appendChild(card);
  });
}

// --- 4. Profil ve Ayarlar ---
function profilEkraniniCiz() {
  const lang = aktifDil();
  const { settings } = state.data;

  if (document.activeElement !== profileNameInput) {
    profileNameInput.value = settings.userName || "";
  }

  avatarGrid.innerHTML = "";
  AVATARLAR.forEach((ikon) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `avatar-btn ${settings.avatar === ikon ? "is-selected" : ""}`;
    btn.textContent = ikon;
    btn.addEventListener("click", () => {
      state.data.settings.avatar = ikon;
      ekraniGuncelle();
    });
    avatarGrid.appendChild(btn);
  });

  languageGrid.innerHTML = "";
  LANGUAGES.forEach((dil) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `option-chip ${settings.language === dil.code ? "is-selected" : ""}`;
    btn.textContent = dil.label;
    btn.addEventListener("click", () => {
      const eskiDil = state.data.settings.language;
      const eskiVarsayilan = dileGoreParaBirimi(eskiDil);
      const yeniVarsayilan = dileGoreParaBirimi(dil.code);
      state.data.settings.language = dil.code;
      // Kullanıcı elle farklı bir para birimi sabitlemediyse, seçilen dilin para birimine otomatik geç
      if (!state.data.settings.currencyManual || state.data.settings.currency === eskiVarsayilan) {
        state.data.settings.currency = yeniVarsayilan;
        state.data.settings.currencyManual = false;
      }
      ekraniGuncelle();
    });
    languageGrid.appendChild(btn);
  });

  currencyRow.innerHTML = "";
  CURRENCIES.forEach((para) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `option-chip ${settings.currency === para.code ? "is-selected" : ""}`;
    btn.textContent = para.label;
    btn.addEventListener("click", () => {
      state.data.settings.currency = para.code;
      state.data.settings.currencyManual = para.code !== dileGoreParaBirimi(state.data.settings.language);
      ekraniGuncelle();
    });
    currencyRow.appendChild(btn);
  });

  const plusSistemiAcik = typeof isPlusSystemEnabled !== "function" || isPlusSystemEnabled();
  const plusAcik = plusSistemiAcik && typeof isPlusActive === "function" && isPlusActive();
  if (plusStatusPill) {
    plusStatusPill.hidden = !plusSistemiAcik;
    plusStatusPill.textContent = t(lang, plusAcik ? "plus.activeStatus" : "plus.inactiveStatus");
    plusStatusPill.className = `tier-badge ${plusAcik ? "tier-plus" : "tier-free"}`;
  }

  // Tema koleksiyon sekmeleri (Ücretsiz / 2027 Özel / Doğa / Dünya Ülkeleri vb.)
  const tumTemalar = typeof _tumTemalariAl === "function" ? _tumTemalariAl() : THEMES;
  const gruplar = plusSistemiAcik && typeof THEME_GROUPS !== "undefined"
    ? THEME_GROUPS
    : [{ id: "free", icon: "🌿" }];
  if (!gruplar.some((g) => g.id === state.activeThemeGroup)) {
    state.activeThemeGroup = "free";
  }

  if (themeGroupTabs) {
    themeGroupTabs.hidden = !plusSistemiAcik;
    themeGroupTabs.innerHTML = "";
    gruplar.forEach((grup) => {
      const tabBtn = document.createElement("button");
      tabBtn.type = "button";
      tabBtn.role = "tab";
      const secili = state.activeThemeGroup === grup.id;
      tabBtn.className = `theme-group-pill ${secili ? "is-active" : ""}`;
      tabBtn.setAttribute("aria-selected", secili ? "true" : "false");
      tabBtn.textContent = `${grup.icon} ${t(lang, `profile.themeGroups.${grup.id}`)}`;
      tabBtn.addEventListener("click", () => {
        state.activeThemeGroup = grup.id;
        profilEkraniniCiz();
      });
      themeGroupTabs.appendChild(tabBtn);
    });
  }

  const gosterilenTemalar = tumTemalar.filter((th) => (th.group || "free") === state.activeThemeGroup);
  const aktifSeciliTema = state.previewThemeId || settings.theme;
  themeGrid.innerHTML = "";
  gosterilenTemalar.forEach((tema) => {
    const kilitli = tema.tier === "plus" && !plusAcik;
    const card = document.createElement("button");
    card.type = "button";
    card.className = `theme-card ${aktifSeciliTema === tema.id ? "is-selected" : ""} ${kilitli ? "is-locked-theme" : ""}`;

    const info = document.createElement("div");
    info.className = "theme-info";

    const nameRow = document.createElement("div");
    nameRow.className = "theme-name-row";

    const nameEl = document.createElement("span");
    nameEl.className = "theme-name";
    const temaAdi = typeof temaAdiniGetir === "function"
      ? temaAdiniGetir(tema, lang)
      : t(lang, `profile.themes.${tema.id}.name`);
    nameEl.textContent = tema.icon ? `${tema.icon} ${temaAdi}` : temaAdi;

    const tierEl = document.createElement("span");
    tierEl.className = `theme-tier ${tema.tier === "plus" ? "is-plus" : ""}`;
    if (tema.tier === "plus") {
      tierEl.textContent = kilitli ? `🔒 ${t(lang, "profile.tierPlus")}` : t(lang, "profile.tierPlus");
    } else if (tema.tier === "seasonal") {
      tierEl.textContent = t(lang, "profile.tierSeasonal");
    } else {
      tierEl.textContent = t(lang, "profile.tierFree");
    }

    nameRow.append(nameEl, tierEl);
    info.appendChild(nameRow);

    const aciklama = typeof temaAciklamasiniGetir === "function"
      ? temaAciklamasiniGetir(tema, lang)
      : "";
    if (aciklama) {
      const descEl = document.createElement("div");
      descEl.className = "theme-desc";
      descEl.textContent = aciklama;
      info.appendChild(descEl);
    }

    const swatches = document.createElement("div");
    swatches.className = "theme-swatches";
    (tema.swatches || tema.preview || []).forEach((hex) => {
      const dot = document.createElement("span");
      dot.className = "swatch";
      dot.style.background = hex;
      swatches.appendChild(dot);
    });

    card.append(info, swatches);
    card.addEventListener("click", () => {
      if (kilitli) {
        plusPenceresiniAc(tema.id);
        return;
      }
      temaOnizlemeBitir(false);
      state.data.settings.theme = tema.id;
      ekraniGuncelle();
    });
    themeGrid.appendChild(card);
  });

  // Bütçe Kilidi ayar kartı (Plus kapalıysa v1.0 sade modda gizlenir; mevcut PIN varsa kullanıcı kapatabilsin diye görünür kalır)
  const kilitKurulu = Boolean(settings.budgetLockEnabled && settings.budgetPinHash);
  if (budgetLockSettingsCard) {
    budgetLockSettingsCard.hidden = !plusSistemiAcik && !kilitKurulu;
  }
  if (setupBudgetLockBtn) setupBudgetLockBtn.hidden = kilitKurulu || !plusSistemiAcik;
  if (changeBudgetPinBtn) changeBudgetPinBtn.hidden = !kilitKurulu;
  if (disableBudgetLockBtn) disableBudgetLockBtn.hidden = !kilitKurulu;
  if (openPlusModalBtn) openPlusModalBtn.hidden = !plusSistemiAcik;

  // Yazı boyutu seçenekleri (Normal / Büyük / Çok Büyük)
  const yaziSecenekleri = [
    { id: "normal", label: `A · ${t(lang, "profile.fontNormal")}` },
    { id: "large",  label: `A+ · ${t(lang, "profile.fontLarge")}` },
    { id: "xlarge", label: `A++ · ${t(lang, "profile.fontXLarge")}` },
  ];
  fontSizeGrid.innerHTML = "";
  yaziSecenekleri.forEach((sec) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `option-chip ${(settings.fontSize || "normal") === sec.id ? "is-selected" : ""}`;
    btn.textContent = sec.label;
    btn.addEventListener("click", () => {
      state.data.settings.fontSize = sec.id;
      ekraniGuncelle();
    });
    fontSizeGrid.appendChild(btn);
  });

  autoSortToggle.checked = Boolean(settings.autoSortTabs);
  if (splashSoundToggle) {
    splashSoundToggle.checked = settings.splashSound !== false;
  }

  tabOrderList.innerHTML = "";
  settings.tabOrder.forEach((tabId, index) => {
    const li = document.createElement("li");
    li.className = "order-row";

    const labelWrap = document.createElement("div");
    labelWrap.className = "order-label";

    const num = document.createElement("span");
    num.className = "order-num";
    num.textContent = String(index + 1);

    const text = document.createElement("span");
    text.textContent = t(lang, `tabs.${tabId}`);

    labelWrap.append(num, text);

    const controls = document.createElement("div");
    controls.className = "order-controls";

    const upBtn = document.createElement("button");
    upBtn.type = "button";
    upBtn.className = "order-btn";
    upBtn.textContent = "↑";
    upBtn.disabled = index === 0;
    upBtn.addEventListener("click", () => sekmeSirasiniKaydir(index, -1));

    const downBtn = document.createElement("button");
    downBtn.type = "button";
    downBtn.className = "order-btn";
    downBtn.textContent = "↓";
    downBtn.disabled = index === settings.tabOrder.length - 1;
    downBtn.addEventListener("click", () => sekmeSirasiniKaydir(index, 1));

    controls.append(upBtn, downBtn);
    li.append(labelWrap, controls);
    tabOrderList.appendChild(li);
  });
}

function sekmeSirasiniKaydir(index, yon) {
  const sira = [...state.data.settings.tabOrder];
  const hedef = index + yon;
  if (hedef < 0 || hedef >= sira.length) return;
  [sira[index], sira[hedef]] = [sira[hedef], sira[index]];
  state.data.settings.tabOrder = sira;
  ekraniGuncelle();
}

// ==================== MODALLAR (NOT / LİSTE / REYON) ====================

function notRengiSec(renk) {
  state.selectedNoteColor = renk;
  noteModalCard.dataset.color = renk;
  colorDots.forEach((dot) => {
    dot.classList.toggle("is-selected", dot.dataset.noteColor === renk);
  });
}

function pinButonunuGuncelle() {
  const lang = aktifDil();
  pinNoteBtn.classList.toggle("is-pinned", state.editingNotePinned);
  pinNoteBtn.textContent = state.editingNotePinned
    ? `📌 ${t(lang, "notes.pinnedBtn")}`
    : `📌 ${t(lang, "notes.pinBtn")}`;
}

function notPenceresiniAc(not = null) {
  const lang = aktifDil();
  copyNoteBtn.textContent = `📋 ${t(lang, "notes.copyBtn")}`;
  if (not) {
    state.editingNoteId = not.id;
    state.editingNotePinned = Boolean(not.pinned);
    noteModalTitle.textContent = t(lang, "notes.modalEditTitle");
    noteTitleInput.value = not.title || "";
    noteBodyInput.value = not.body || "";
    notRengiSec(not.color || "yellow");
    deleteNoteBtn.hidden = false;
  } else {
    state.editingNoteId = null;
    state.editingNotePinned = false;
    noteModalTitle.textContent = t(lang, "notes.modalNewTitle");
    noteTitleInput.value = "";
    noteBodyInput.value = "";
    notRengiSec("yellow");
    deleteNoteBtn.hidden = true;
  }
  pinButonunuGuncelle();
  noteModal.hidden = false;
  noteTitleInput.focus();
}

function notPenceresiniKapat() {
  noteModal.hidden = true;
  state.editingNoteId = null;
}

// Alışveriş listesi oluştur / düzenle / sil penceresi
function listeIkonSec(ikon) {
  state.selectedListIcon = ikon;
  listIconGrid.innerHTML = "";
  LISTE_IKONLARI.forEach((secenek) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `list-icon-option ${secenek === ikon ? "is-selected" : ""}`;
    btn.textContent = secenek;
    btn.addEventListener("click", () => listeIkonSec(secenek));
    listIconGrid.appendChild(btn);
  });
}

function listePenceresiniAc(liste = null) {
  const lang = aktifDil();
  if (!liste && typeof canAddMore === "function" && !canAddMore("shoppingLists", state.data.shoppingLists.length)) {
    if (typeof isPlusSystemEnabled !== "function" || isPlusSystemEnabled()) {
      plusPenceresiniAc(null);
    }
    return;
  }
  if (liste) {
    state.editingListId = liste.id;
    listModalTitle.textContent = t(lang, "shopping.editListModalTitle");
    listNameInput.value = listeGorunenAdi(liste);
    listeIkonSec(liste.icon || "🛒");
    listGroceryModeCheckbox.checked = Boolean(liste.groceryMode);
    saveListBtn.textContent = t(lang, "notes.saveBtn");
    deleteListBtn.hidden = state.data.shoppingLists.length <= 1;
  } else {
    state.editingListId = null;
    listModalTitle.textContent = t(lang, "shopping.newListModalTitle");
    listNameInput.value = "";
    listeIkonSec("🛒");
    listGroceryModeCheckbox.checked = false;
    saveListBtn.textContent = t(lang, "shopping.createListBtn");
    deleteListBtn.hidden = true;
  }
  listModal.hidden = false;
  listNameInput.focus();
}

function listePenceresiniKapat() {
  listModal.hidden = true;
  state.editingListId = null;
}

// Ürünün reyonunu elle değiştirme penceresi
function kategoriPenceresiniAc(urun) {
  const lang = aktifDil();
  state.editingCategoryItemId = urun.id;
  categoryModalTitle.textContent = urun.name;

  categoryPickerGrid.innerHTML = "";
  SHOPPING_CATEGORIES.forEach((cat) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `category-pick-btn ${urun.category === cat.id ? "is-selected" : ""}`;
    btn.textContent = `${cat.icon} ${t(lang, `shopping.categories.${cat.id}`)}`;
    btn.addEventListener("click", () => {
      urun.category = cat.id;
      kategoriPenceresiniKapat();
      ekraniGuncelle();
    });
    categoryPickerGrid.appendChild(btn);
  });

  categoryModal.hidden = false;
}

function kategoriPenceresiniKapat() {
  categoryModal.hidden = true;
  state.editingCategoryItemId = null;
}

function alisverisDuzenlePenceresiniAc(urun, marketModu) {
  const lang = aktifDil();
  state.editingShoppingItemId = urun.id;
  shoppingEditNameInput.value = urun.name || "";
  shoppingEditQtyRow.hidden = !marketModu;

  if (marketModu) {
    const mevcutSayi = typeof urun.qtyVal === "number" && urun.qtyVal > 0 ? urun.qtyVal : (parseFloat(String(urun.qty || "").replace(",", ".")) || 1);
    const mevcutBirim = urun.qtyUnit || "pcs";
    shoppingEditQtyInput.value = String(mevcutSayi);
    birimSeciciyiDoldur(shoppingEditUnitSelect, lang, mevcutBirim);
  }

  shoppingEditModal.hidden = false;
  shoppingEditNameInput.focus();
}

function alisverisDuzenlePenceresiniKapat() {
  shoppingEditModal.hidden = true;
  state.editingShoppingItemId = null;
}

// Sekmeler yalnızca alt menüden dokunarak değişir (yatay tema/liste kaydırırken kazara geçiş önlenir)

// ==================== OLAY DİNLEYİCİLER ====================

headerAvatarBtn.addEventListener("click", () => sekmeyeGec("profile"));
quickLangBtn.addEventListener("click", () => sekmeyeGec("profile"));

searchInput.addEventListener("input", (event) => {
  state.searchQuery = event.target.value;
  yapilacaklariCiz();
  alisverisiCiz();
  notlariCiz();
  if (state.activeTab === "budget" && budgetUI.selectedMonthKey) {
    ayDetayiniCiz(budgetUI.selectedMonthKey);
  }
});

// Pastel Dialog olayları
dialogForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (activeDialogMode === "prompt") dialoguKapat(dialogInput.value);
  else dialoguKapat(true);
});

dialogCancelBtn.addEventListener("click", () => {
  dialoguKapat(dialogIptalDegeri());
});

dialogCloseBtn.addEventListener("click", () => {
  dialoguKapat(dialogIptalDegeri());
});

// Yapılacaklar + Mini Takvim
todoModeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    state.todoMode = btn.dataset.todoMode;
    yapilacaklariCiz();
  });
});

todoTodayBanner.addEventListener("click", () => {
  state.todayDrawerOpen = !state.todayDrawerOpen;
  yapilacaklariCiz();
});

if (todoOpenCalTodayBtn) {
  todoOpenCalTodayBtn.addEventListener("click", () => {
    state.todoMode = "calendar";
    state.calSelectedDate = bugunISO();
    state.calMonthKey = simdikiAyAnahtari();
    yapilacaklariCiz();
  });
}

calPrevBtn.addEventListener("click", () => {
  state.calMonthKey = ayEkle(state.calMonthKey, -1);
  state.calSelectedDate = `${state.calMonthKey}-01`;
  miniTakvimiCiz();
});

calNextBtn.addEventListener("click", () => {
  state.calMonthKey = ayEkle(state.calMonthKey, 1);
  state.calSelectedDate = `${state.calMonthKey}-01`;
  miniTakvimiCiz();
});

calDayForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const metin = calDayInput.value.trim();
  if (!metin) return;

  state.data.todos.unshift({
    id: yeniId("t"),
    text: metin,
    date: state.calSelectedDate,
    done: false,
  });

  calDayInput.value = "";
  akilliSiralamaUygula("todo");
  ekraniGuncelle();
});

todoForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const metin = todoInput.value.trim();
  if (!metin) return;

  const yeniGorev = {
    id: yeniId("t"),
    text: metin,
    done: false,
  };
  if (state.selectedTodoColor) {
    yeniGorev.color = state.selectedTodoColor;
  }
  state.data.todos.unshift(yeniGorev);

  todoInput.value = "";
  akilliSiralamaUygula("todo");
  ekraniGuncelle();
});

// Yapılacaklar post-it renk seçici (ekleme kutusu)
todoComposerColorBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    state.selectedTodoColor = btn.dataset.todoColor || "";
    todoComposerColorBtns.forEach((b) => b.classList.toggle("is-selected", b === btn));
  });
});

// Yapılacaklar renk filtresi (Tümü + 5 pastel renk)
todoColorFilterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    state.todoColorFilter = btn.dataset.todoColorFilter || "all";
    todoColorFilterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
    yapilacaklariCiz();
  });
});

// Yapılacak görev düzenleme ve sonradan renk değiştirme penceresi
function gorevDuzenleRengiSec(renk) {
  state.editingTodoColor = renk || "";
  todoEditColorBtns.forEach((b) => {
    b.classList.toggle("is-selected", (b.dataset.todoEditColor || "") === state.editingTodoColor);
  });
}

function gorevDuzenlePenceresiniAc(gorev) {
  if (!todoEditModal || !gorev) return;
  state.editingTodoId = gorev.id;
  todoEditTextInput.value = gorev.text || "";
  gorevDuzenleRengiSec(gorev.color || "");
  todoEditModal.hidden = false;
  todoEditTextInput.focus();
}

function gorevDuzenlePenceresiniKapat() {
  if (todoEditModal) todoEditModal.hidden = true;
  state.editingTodoId = null;
}

todoEditColorBtns.forEach((btn) => {
  btn.addEventListener("click", () => gorevDuzenleRengiSec(btn.dataset.todoEditColor || ""));
});
if (closeTodoEditModalBtn) closeTodoEditModalBtn.addEventListener("click", gorevDuzenlePenceresiniKapat);
if (cancelTodoEditBtn) cancelTodoEditBtn.addEventListener("click", gorevDuzenlePenceresiniKapat);
if (todoEditForm) {
  todoEditForm.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const hedef = state.data.todos.find((g) => g.id === state.editingTodoId);
    const yeniMetin = todoEditTextInput.value.trim().slice(0, 140);
    if (!hedef || !yeniMetin) return;
    hedef.text = yeniMetin;
    if (state.editingTodoColor) hedef.color = state.editingTodoColor;
    else delete hedef.color;
    gorevDuzenlePenceresiniKapat();
    ekraniGuncelle();
  });
}

todoFilterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    state.todoFilter = btn.dataset.todoFilter;
    todoFilterButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
    yapilacaklariCiz();
  });
});

todoClearDoneBtn.addEventListener("click", () => {
  state.data.todos = state.data.todos.filter((item) => item.date || !item.done);
  ekraniGuncelle();
});

// Alışveriş
editActiveListBtn.addEventListener("click", () => listePenceresiniAc(aktifAlisverisListesi()));
shoppingShowListsBtn.addEventListener("click", () => {
  state.shoppingSubBarOpen = true;
  ekraniGuncelle();
});

shoppingArrangeBtn.addEventListener("click", () => {
  const liste = aktifAlisverisListesi();
  const suAnGruplu = Boolean(liste.grouped || liste.autoGroup);
  if (suAnGruplu) {
    liste.grouped = false;
    liste.autoGroup = false;
  } else {
    liste.grouped = true;
  }
  ekraniGuncelle();
});

shoppingAutoSortBtn.addEventListener("click", () => {
  const liste = aktifAlisverisListesi();
  liste.autoGroup = !liste.autoGroup;
  if (liste.autoGroup) {
    liste.grouped = true;
  }
  ekraniGuncelle();
});

// Ürün adı kutusunda Enter'a tek basışta doğrudan ekle (WhatsApp mesajı hızında!)
shoppingNameInput.addEventListener("input", () => alisverisOnerileriniGuncelle(false));
shoppingNameInput.addEventListener("focus", () => {
  if (shoppingNameInput.value.trim()) alisverisOnerileriniGuncelle(false);
});
shoppingNameInput.addEventListener("blur", () => {
  setTimeout(() => {
    if (shoppingSuggestionsEl) shoppingSuggestionsEl.hidden = true;
  }, 150);
});
shoppingNameInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.isComposing) {
    event.preventDefault();
    if (temizleUrunAdi(shoppingNameInput.value)) {
      shoppingForm.requestSubmit();
    }
  }
});

if (shoppingShareBtn) {
  shoppingShareBtn.addEventListener("click", alisverisListesiniPaylas);
}

shoppingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const lang = aktifDil();
  const urunAdi = temizleUrunAdi(shoppingNameInput.value);
  const liste = aktifAlisverisListesi();
  if (!urunAdi) return;

  if (liste.groceryMode) {
    const girilen = parseFloat(String(shoppingQtyInput.value).replace(",", "."));
    const sayi = girilen > 0 ? Math.round(girilen * 100) / 100 : 1;
    const birim = shoppingUnitSelect?.value || "pcs";

    // Aynı listede alınmamış aynı [Ad, Birim] zaten varsa miktarı otomatik topla!
    const ayniUrun = state.data.shopping.find(
      (s) =>
        s.listId === liste.id &&
        !s.bought &&
        kucukHarf(temizleUrunAdi(s.name)) === kucukHarf(urunAdi) &&
        ((s.qtyUnit || "pcs") === birim)
    );

    if (ayniUrun) {
      const eskiSayi = typeof ayniUrun.qtyVal === "number" && ayniUrun.qtyVal > 0
        ? ayniUrun.qtyVal
        : (parseFloat(String(ayniUrun.qty || "").replace(",", ".")) || 1);
      ayniUrun.name = urunAdi;
      ayniUrun.qtyVal = Math.round((eskiSayi + sayi) * 100) / 100;
      ayniUrun.qtyUnit = birim;
      ayniUrun.qty = alisverisMiktarMetni(ayniUrun, lang);
    } else {
      const yeniUrun = {
        id: yeniId("s"),
        listId: liste.id,
        name: urunAdi,
        qtyVal: sayi,
        qtyUnit: birim,
        qty: "",
        category: detectShoppingCategory(urunAdi, aktifLocale()),
        bought: false,
      };
      yeniUrun.qty = alisverisMiktarMetni(yeniUrun, lang);
      state.data.shopping.unshift(yeniUrun);
    }
  } else {
    state.data.shopping.unshift({
      id: yeniId("s"),
      listId: liste.id,
      name: urunAdi,
      qty: "",
      category: detectShoppingCategory(urunAdi, aktifLocale()),
      bought: false,
    });
  }

  shoppingNameInput.value = "";
  shoppingQtyInput.value = "";
  if (shoppingUnitSelect) shoppingUnitSelect.value = "pcs";
  if (shoppingSuggestionsEl) shoppingSuggestionsEl.hidden = true;
  shoppingNameInput.focus();
  akilliSiralamaUygula("shopping");
  ekraniGuncelle();
});

shoppingClearBoughtBtn.addEventListener("click", () => {
  const liste = aktifAlisverisListesi();
  state.data.shopping = state.data.shopping.filter(
    (s) => !(s.listId === liste.id && s.bought)
  );
  ekraniGuncelle();
});

shoppingClearAllBtn.addEventListener("click", async () => {
  const liste = aktifAlisverisListesi();
  const lang = aktifDil();
  const onay = await pastelConfirm({
    title: t(lang, "shopping.clearAllList"),
    message: t(lang, "shopping.clearAllConfirm", { name: listeGorunenAdi(liste) }),
  });
  if (!onay) return;
  state.data.shopping = state.data.shopping.filter((s) => s.listId !== liste.id);
  ekraniGuncelle();
});

// Liste oluştur / düzenle / sil formu
closeListModalBtn.addEventListener("click", listePenceresiniKapat);
cancelListBtn.addEventListener("click", listePenceresiniKapat);

listForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const ad = listNameInput.value.trim();
  if (!ad) {
    listNameInput.focus();
    return;
  }

  if (state.editingListId) {
    const mevcut = state.data.shoppingLists.find((l) => l.id === state.editingListId);
    if (mevcut) {
      const eskiGorunenAd = listeGorunenAdi(mevcut);
      if (ad !== eskiGorunenAd) {
        mevcut.name = ad;
        delete mevcut.defaultKey; // Yalnızca isim gerçekten değiştirildiyse özel isim olur
      }
      mevcut.icon = state.selectedListIcon;
      mevcut.groceryMode = listGroceryModeCheckbox.checked;
    }
  } else {
    const yeniListe = {
      id: yeniId("sl"),
      name: ad,
      icon: state.selectedListIcon,
      groceryMode: listGroceryModeCheckbox.checked,
      grouped: false,
      autoGroup: false,
    };
    state.data.shoppingLists.push(yeniListe);
    state.activeShoppingListId = yeniListe.id;
    state.shoppingSubBarOpen = true;
  }

  listePenceresiniKapat();
  ekraniGuncelle();
});

deleteListBtn.addEventListener("click", async () => {
  if (!state.editingListId) return;
  const lang = aktifDil();
  if (state.data.shoppingLists.length <= 1) {
    await pastelAlert({
      title: t(lang, "tabs.shopping"),
      message: t(lang, "shopping.lastListWarn"),
    });
    return;
  }

  const silinecek = state.data.shoppingLists.find((l) => l.id === state.editingListId);
  if (!silinecek) return;

  const onay = await pastelConfirm({
    title: t(lang, "shopping.deleteListBtn"),
    message: t(lang, "shopping.deleteListConfirm", { name: listeGorunenAdi(silinecek) }),
  });
  if (!onay) return;

  state.data.shoppingLists = state.data.shoppingLists.filter((l) => l.id !== silinecek.id);
  state.data.shopping = state.data.shopping.filter((item) => item.listId !== silinecek.id);
  state.activeShoppingListId = state.data.shoppingLists[0].id;

  listePenceresiniKapat();
  ekraniGuncelle();
});

// Kategori seçici modalı kapatma
closeCategoryModalBtn.addEventListener("click", kategoriPenceresiniKapat);
categoryModal.addEventListener("click", (event) => {
  if (event.target === categoryModal) kategoriPenceresiniKapat();
});

// Alışveriş ürünü düzenleme modalı
closeShoppingEditModalBtn.addEventListener("click", alisverisDuzenlePenceresiniKapat);
cancelShoppingEditBtn.addEventListener("click", alisverisDuzenlePenceresiniKapat);
shoppingEditForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const lang = aktifDil();
  const urun = state.data.shopping.find((s) => s.id === state.editingShoppingItemId);
  const yeniAd = temizleUrunAdi(shoppingEditNameInput.value);
  if (!urun || !yeniAd) return;

  const adDegisti = kucukHarf(temizleUrunAdi(urun.name)) !== kucukHarf(yeniAd);
  urun.name = yeniAd;
  if (adDegisti) {
    urun.category = detectShoppingCategory(yeniAd, aktifLocale());
  }

  const liste = state.data.shoppingLists.find((l) => l.id === urun.listId);
  if (liste && liste.groceryMode) {
    const girilen = parseFloat(String(shoppingEditQtyInput.value).replace(",", "."));
    urun.qtyVal = girilen > 0 ? Math.round(girilen * 100) / 100 : 1;
    urun.qtyUnit = shoppingEditUnitSelect.value || "pcs";
    urun.qty = alisverisMiktarMetni(urun, lang);

    // Düzenleme sonrası aynı listede aynı [Ad, Birim] olan başka bir alınmamış ürün varsa birleştir!
    if (!urun.bought) {
      const eslesen = state.data.shopping.find(
        (s) =>
          s.id !== urun.id &&
          s.listId === urun.listId &&
          !s.bought &&
          kucukHarf(temizleUrunAdi(s.name)) === kucukHarf(urun.name) &&
          ((s.qtyUnit || "pcs") === urun.qtyUnit)
      );
      if (eslesen) {
        const digerVal = typeof eslesen.qtyVal === "number" && eslesen.qtyVal > 0
          ? eslesen.qtyVal
          : (parseFloat(String(eslesen.qty || "").replace(",", ".")) || 1);
        eslesen.qtyVal = Math.round((digerVal + urun.qtyVal) * 100) / 100;
        eslesen.qtyUnit = urun.qtyUnit;
        eslesen.qty = alisverisMiktarMetni(eslesen, lang);
        state.data.shopping = state.data.shopping.filter((s) => s.id !== urun.id);
      }
    }
  }

  alisverisDuzenlePenceresiniKapat();
  ekraniGuncelle();
});

// Notlar (Renk Filtresi, Pin & Kopyala)
noteFilterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    state.noteColorFilter = btn.dataset.noteFilter;
    notlariCiz();
  });
});

pinNoteBtn.addEventListener("click", () => {
  state.editingNotePinned = !state.editingNotePinned;
  pinButonunuGuncelle();
});

copyNoteBtn.addEventListener("click", async () => {
  const lang = aktifDil();
  const metin = [noteTitleInput.value.trim(), noteBodyInput.value.trim()].filter(Boolean).join("\n\n");
  if (!metin) return;
  await panoyaKopyala(metin);
  copyNoteBtn.textContent = `📋 ${t(lang, "notes.copiedBtn")}`;
  setTimeout(() => {
    copyNoteBtn.textContent = `📋 ${t(aktifDil(), "notes.copyBtn")}`;
  }, 1500);
});

openNoteModalBtn.addEventListener("click", () => notPenceresiniAc(null));
closeNoteModalBtn.addEventListener("click", notPenceresiniKapat);
cancelNoteBtn.addEventListener("click", notPenceresiniKapat);

// Tek ortak pencere kapatıcı (Escape tuşu ve Android geri tuşu aynı temiz yolu kullanır — M-03)
function acikModaliKapat() {
  if (!dialogModal.hidden) {
    dialoguKapat(dialogIptalDegeri());
    return true;
  }
  if (privacyWelcomeModal && !privacyWelcomeModal.hidden) {
    state.data.settings.privacyAcknowledged = true;
    verileriKaydet();
    privacyWelcomeModal.hidden = true;
    return true;
  }
  if (!noteModal.hidden) {
    notPenceresiniKapat();
    return true;
  }
  if (!listModal.hidden) {
    listePenceresiniKapat();
    return true;
  }
  if (todoEditModal && !todoEditModal.hidden) {
    gorevDuzenlePenceresiniKapat();
    return true;
  }
  if (!categoryModal.hidden) {
    kategoriPenceresiniKapat();
    return true;
  }
  if (!shoppingEditModal.hidden) {
    alisverisDuzenlePenceresiniKapat();
    return true;
  }
  if (!document.getElementById("month-modal").hidden) {
    ayEklePenceresiniKapat();
    return true;
  }
  if (!document.getElementById("vault-modal").hidden) {
    kumbaraPenceresiniKapat();
    return true;
  }
  if (!document.getElementById("recurring-modal").hidden) {
    sabitGiderPenceresiniKapat();
    return true;
  }
  if (!document.getElementById("tx-edit-modal").hidden) {
    islemDuzenlemePenceresiniKapat();
    return true;
  }
  if (plusModal && !plusModal.hidden) {
    plusPenceresiniKapat();
    return true;
  }
  if (pinModal && !pinModal.hidden) {
    pinPenceresiniKapat();
    return true;
  }
  if (calEventModal && !calEventModal.hidden) {
    takvimKaydiPenceresiniKapat();
    return true;
  }
  if (!document.getElementById("budget-cat-modal").hidden) {
    kategoriEklePenceresiniKapat();
    return true;
  }
  return false;
}

if (privacyAcceptBtn) {
  privacyAcceptBtn.addEventListener("click", () => {
    state.data.settings.privacyAcknowledged = true;
    verileriKaydet();
    if (privacyWelcomeModal) privacyWelcomeModal.hidden = true;
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    acikModaliKapat();
  }
});

colorDots.forEach((dot) => {
  dot.addEventListener("click", () => notRengiSec(dot.dataset.noteColor));
});

noteForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const lang = aktifDil();
  const baslik = noteTitleInput.value.trim();
  const icerik = noteBodyInput.value.trim();

  if (!baslik && !icerik) {
    noteTitleInput.focus();
    return;
  }

  if (state.editingNoteId) {
    const mevcut = state.data.notes.find((n) => n.id === state.editingNoteId);
    if (mevcut) {
      mevcut.title = baslik || t(lang, "notes.untitled");
      mevcut.body = icerik;
      mevcut.color = state.selectedNoteColor;
      mevcut.pinned = state.editingNotePinned;
      mevcut.updatedAt = simdikiZamanMetni();
    }
  } else {
    state.data.notes.unshift({
      id: yeniId("n"),
      title: baslik || t(lang, "notes.untitled"),
      body: icerik,
      color: state.selectedNoteColor,
      pinned: state.editingNotePinned,
      updatedAt: simdikiZamanMetni(),
    });
    akilliSiralamaUygula("notes");
  }

  notPenceresiniKapat();
  ekraniGuncelle();
});

deleteNoteBtn.addEventListener("click", () => {
  if (!state.editingNoteId) return;
  state.data.notes = state.data.notes.filter((n) => n.id !== state.editingNoteId);
  notPenceresiniKapat();
  ekraniGuncelle();
});

// Profil / Ayarlar
profileNameInput.addEventListener("input", (event) => {
  state.data.settings.userName = event.target.value;
  verileriKaydet();
  ustBilgiyiGuncelle();
});

autoSortToggle.addEventListener("change", (event) => {
  state.data.settings.autoSortTabs = event.target.checked;
  verileriKaydet();
});

if (splashSoundToggle) {
  splashSoundToggle.addEventListener("change", (event) => {
    state.data.settings.splashSound = event.target.checked;
    verileriKaydet();
  });
}

if (replaySplashBtn) {
  replaySplashBtn.addEventListener("click", () => {
    acilisAnimasyonunuOynat(true);
  });
}

resetTabOrderBtn.addEventListener("click", () => {
  state.data.settings.tabOrder = [...VARSAYILAN_SEKME_SIRASI];
  ekraniGuncelle();
});

// ==================== VERİ YEDEKLEME (YALNIZCA KULLANICININ CİHAZINDA) ====================

// Bütçe kilidi aktifken Profil'den JSON yedek veya CSV dışa aktarma bypass'ını önler (A-01)
async function butceDisaAktarimEngelliMi() {
  if (typeof butceKilitliMi === "function" && butceKilitliMi(state.data.settings)) {
    const lang = aktifDil();
    await pastelAlert({
      title: t(lang, "backup.sectionTitle"),
      message: t(lang, "backup.budgetLockedExportWarn"),
    });
    return true;
  }
  return false;
}

// Ortak dosya indirme / yerel paylaşım yardımcısı (JSON & CSV tek kaynaktan — B-03)
async function dosyaIndirVeyaPaylas({ fileName, content, mimeType }) {
  const cap = window.Capacitor;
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

exportBackupBtn.addEventListener("click", async () => {
  if (await butceDisaAktarimEngelliMi()) return;
  const tarih = new Date().toISOString().slice(0, 10);
  const dosyaAdi = `nokonotes-backup-${tarih}.json`;
  const paket = {
    app: APP_BRAND_NAME,
    version: 3,
    exportedAt: new Date().toISOString(),
    data: state.data,
  };
  await dosyaIndirVeyaPaylas({
    fileName: dosyaAdi,
    content: JSON.stringify(paket, null, 2),
    mimeType: "application/json",
  });
});

importBackupBtn.addEventListener("click", () => {
  importBackupFile.value = "";
  importBackupFile.click();
});

if (exportExcelBtn) {
  exportExcelBtn.addEventListener("click", async () => {
    if (await butceDisaAktarimEngelliMi()) return;
    const lang = aktifDil();
    const txs = state.data.budget?.transactions || [];
    if (txs.length === 0) {
      await pastelAlert({
        title: t(lang, "backup.sectionTitle"),
        message: t(lang, "backup.exportExcelEmpty"),
      });
      return;
    }

    const ayirici = ["tr", "it", "de", "fr", "es"].includes(lang) ? ";" : ",";
    const hucre = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const basliklar = t(lang, "backup.csvHeaders");
    const paraKod = aktifParaBirimi().code;

    const satirlar = [
      (Array.isArray(basliklar) ? basliklar : ["Date", "Month", "Type", "Category", "Note", "Payment", "Amount", "Currency", "Installment", "Recurring"])
        .map(hucre)
        .join(ayirici),
    ];

    const sirali = [...txs].sort((a, b) => (a.dateISO || a.monthKey || "").localeCompare(b.dateISO || b.monthKey || ""));
    sirali.forEach((tx) => {
      const catInfo = kategoriBilgisi(tx.category, tx.type);
      const turLabel = tx.type === "income" ? t(lang, "budget.typeIncome") : t(lang, "budget.typeExpense");
      const odemeLabel = tx.type === "income"
        ? "-"
        : (tx.payment === "card" ? t(lang, "budget.filterCard") : t(lang, "budget.filterCash"));
      const tutarStr = ayirici === ";" ? String(tx.amount ?? 0).replace(".", ",") : String(tx.amount ?? 0);
      const taksitStr = tx.installmentTotal > 1 ? `${tx.installmentIndex}/${tx.installmentTotal}` : "-";
      const sabitStr = tx.recurring ? "✓" : "";

      satirlar.push([
        tx.dateISO || tx.monthKey || "",
        tx.monthKey || "",
        turLabel,
        catInfo.name,
        tx.note || "",
        odemeLabel,
        tutarStr,
        paraKod,
        taksitStr,
        sabitStr,
      ].map(hucre).join(ayirici));
    });

    const csvMetin = "\uFEFF" + satirlar.join("\r\n");
    const tarih = new Date().toISOString().slice(0, 10);
    await dosyaIndirVeyaPaylas({
      fileName: `nokonotes-budget-${tarih}.csv`,
      content: csvMetin,
      mimeType: "text/csv;charset=utf-8;",
    });
  });
}

importBackupFile.addEventListener("change", (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  const lang = aktifDil();

  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      const kaynak = parsed && parsed.data ? parsed.data : parsed;
      if (!kaynak || typeof kaynak !== "object" || (!Array.isArray(kaynak.todos) && !kaynak.budget)) {
        throw new Error("invalid");
      }

      // Önce bellekte doğrula ve normalleştir; bozuksa mevcut kayıtlara hiç dokunma (M-05)
      const temizVeri = veriyiNormalizeEt(kaynak);

      const onay = await pastelConfirm({
        title: t(lang, "backup.sectionTitle"),
        message: t(lang, "backup.importConfirm"),
      });
      if (!onay) return;

      state.data = temizVeri;
      verileriKaydet();
      if (typeof butceyiTekrarKilitle === "function") butceyiTekrarKilitle();
      budgetUI.selectedMonthKey = null;
      state.activeShoppingListId = state.data.shoppingLists[0]?.id || "sl-market";
      sonBildirimImzasi = null;
      ekraniGuncelle({ full: true });
      await pastelAlert({
        title: t(aktifDil(), "backup.sectionTitle"),
        message: t(aktifDil(), "backup.importSuccess"),
      });
    } catch (err) {
      console.warn("Yedek yükleme hatası:", err);
      await pastelAlert({
        title: t(lang, "backup.sectionTitle"),
        message: t(lang, "backup.importError"),
      });
    }
  };
  reader.readAsText(file);
});

resetAllDataBtn.addEventListener("click", async () => {
  const lang = aktifDil();
  const onay = await pastelConfirm({
    title: t(lang, "backup.resetAllBtn"),
    message: t(lang, "backup.resetAllConfirm"),
  });
  if (!onay) return;
  localStorage.removeItem(STORAGE_KEY);
  if (typeof pinDenemeleriSifirla === "function") pinDenemeleriSifirla();
  if (typeof butceyiTekrarKilitle === "function") butceyiTekrarKilitle();
  budgetUnlockBuffer = "";
  _pinNoktalariniGuncelle(budgetPinDots, 0);
  state.data = varsayilanVerilerOlustur(lang);
  budgetUI.selectedMonthKey = null;
  state.activeShoppingListId = state.data.shoppingLists[0]?.id || "sl-market";
  sonTemaImzasi = null;
  sonUygulananDil = null;
  sonBildirimImzasi = null;
  sekmeyeGec(state.data.settings.tabOrder[0] || "todo");
});

// Sayfa kapatılırken son değişikliklerin kaydedildiğinden emin ol
window.addEventListener("beforeunload", verileriKaydet);

// Android telefon geri tuşu (açık pencere varsa kapat, Bütçe detayından Aylar'a dön — M-03 / A-05)
if (window.Capacitor?.isNativePlatform?.() && window.Capacitor.Plugins?.App) {
  window.Capacitor.Plugins.App.addListener("backButton", () => {
    if (acikModaliKapat()) return;
    if (state.activeTab === "budget" && budgetUI.selectedMonthKey) {
      if (typeof butceAylarinaDon === "function") {
        butceAylarinaDon();
      } else {
        budgetUI.selectedMonthKey = null;
        state.searchQuery = "";
        searchInput.value = "";
        ekraniGuncelle();
      }
      return;
    }
    if (state.activeTab === "shopping") {
      const anaSekme = state.data.settings.tabOrder.find((s) => s !== "shopping") || "todo";
      sekmeyeGec(anaSekme);
      return;
    }
    verileriKaydet();
    window.Capacitor.Plugins.App.exitApp();
  });
}

// ==================== SÜRÜKLE-BIRAK SIRALAMA (YAPILACAKLAR · TAKVİM · NOTLAR) ====================
if (typeof surukleSiralaBagla === "function") {
  surukleSiralaBagla(todoList, {
    onReorder: (kaynakId, hedefId) => {
      if (dizideTasi(state.data.todos, kaynakId, hedefId)) {
        ekraniGuncelle();
      }
    },
  });

  surukleSiralaBagla(calDayList, {
    onReorder: (kaynakId, hedefId) => {
      if (dizideTasi(state.data.todos, kaynakId, hedefId)) {
        ekraniGuncelle();
      }
    },
  });

  surukleSiralaBagla(notesGrid, {
    canDrop: (kaynakId, hedefId) => {
      const a = state.data.notes.find((n) => n.id === kaynakId);
      const b = state.data.notes.find((n) => n.id === hedefId);
      return Boolean(a && b && Boolean(a.pinned) === Boolean(b.pinned));
    },
    onReorder: (kaynakId, hedefId) => {
      if (dizideTasi(state.data.notes, kaynakId, hedefId)) {
        ekraniGuncelle();
      }
    },
  });
}

// ==================== NOKONOTES PLUS & 10 SN TEMA ÖNİZLEME ====================
let temaOnizlemeZamanlayici = null;

function temaOnizlemeMetniniGuncelle() {
  if (!themePreviewText || !state.previewThemeId) return;
  const lang = aktifDil();
  const meta = typeof temaMetaBul === "function" ? temaMetaBul(state.previewThemeId) : null;
  const ad = meta && typeof temaAdiniGetir === "function" ? temaAdiniGetir(meta, lang) : state.previewThemeId;
  themePreviewText.textContent = t(lang, "plus.previewBanner", {
    theme: ad,
    sec: state.previewSecondsLeft,
  });
}

function temaOnizlemeBitir(yenidenUygula = true) {
  if (temaOnizlemeZamanlayici) {
    clearInterval(temaOnizlemeZamanlayici);
    temaOnizlemeZamanlayici = null;
  }
  state.previewThemeId = null;
  state.previewSecondsLeft = 0;
  if (themePreviewBanner) themePreviewBanner.hidden = true;
  if (yenidenUygula) {
    temayiUygula();
    profilEkraniniCiz();
  }
}

function temaOnizlemeBaslat(temaId) {
  temaOnizlemeBitir(false);
  state.previewThemeId = temaId;
  state.previewSecondsLeft = 10;
  temayiUygula();
  temaOnizlemeMetniniGuncelle();
  if (themePreviewBanner) themePreviewBanner.hidden = false;
  profilEkraniniCiz();

  temaOnizlemeZamanlayici = setInterval(() => {
    state.previewSecondsLeft -= 1;
    if (state.previewSecondsLeft <= 0) {
      temaOnizlemeBitir(true);
    } else {
      temaOnizlemeMetniniGuncelle();
    }
  }, 1000);
}

function plusPenceresiniAc(temaId = null) {
  if (!plusModal) return;
  const lang = aktifDil();
  const plusAcik = typeof isPlusActive === "function" && isPlusActive();
  state.pendingPlusThemeId = temaId;

  if (plusPreviewThemeBtn) {
    plusPreviewThemeBtn.hidden = !temaId || plusAcik;
  }
  if (plusTestToggleBtn) {
    plusTestToggleBtn.textContent = t(
      lang,
      plusAcik ? "plus.testDisableBtn" : "plus.testEnableBtn"
    );
  }
  plusModal.hidden = false;
}

function plusPenceresiniKapat() {
  if (plusModal) plusModal.hidden = true;
  state.pendingPlusThemeId = null;
}

if (closePlusModalBtn) closePlusModalBtn.addEventListener("click", plusPenceresiniKapat);
if (openPlusModalBtn) openPlusModalBtn.addEventListener("click", () => plusPenceresiniAc(null));
if (plusStatusPill) plusStatusPill.addEventListener("click", () => plusPenceresiniAc(null));
if (themePreviewCloseBtn) themePreviewCloseBtn.addEventListener("click", () => temaOnizlemeBitir(true));
if (themePreviewUnlockBtn) {
  themePreviewUnlockBtn.addEventListener("click", () => {
    plusPenceresiniAc(state.previewThemeId);
  });
}
if (plusPreviewThemeBtn) {
  plusPreviewThemeBtn.addEventListener("click", () => {
    const hedefTema = state.pendingPlusThemeId;
    plusPenceresiniKapat();
    if (hedefTema) temaOnizlemeBaslat(hedefTema);
  });
}
if (plusTestToggleBtn) {
  plusTestToggleBtn.addEventListener("click", async () => {
    const plusAcik = typeof isPlusActive === "function" && isPlusActive();
    const bekleyenTema = state.pendingPlusThemeId;
    if (plusAcik) {
      await activeBillingAdapter.revokePreview();
      temaOnizlemeBitir(false);
    } else {
      await activeBillingAdapter.purchasePlus();
      temaOnizlemeBitir(false);
      if (bekleyenTema) {
        state.data.settings.theme = bekleyenTema;
      }
    }
    plusPenceresiniKapat();
    ekraniGuncelle();
  });
}

// ==================== BÜTÇE KİLİDİ (4 HANELİ PIN + 2 KADEMELİ KURTARMA + 5 YANLIŞTA 30 SN) ====================
let budgetUnlockBuffer = "";
const pinModalState = {
  mode: "setup",    // "setup" | "change" | "disable"
  step: "new",      // "verify" | "new" | "confirm" | "recovery"
  buffer: "",
  firstPin: "",
  pendingHash: "",
};

function _pinNoktalariniGuncelle(container, uzunluk) {
  if (!container) return;
  container.querySelectorAll(".pin-dot").forEach((dot, idx) => {
    dot.classList.toggle("is-filled", idx < uzunluk);
  });
}

function pinPenceresiniAc(mode) {
  if (!pinModal) return;
  const lang = aktifDil();
  pinModalState.mode = mode;
  pinModalState.step = mode === "setup" ? "new" : "verify";
  pinModalState.buffer = "";
  pinModalState.firstPin = "";
  pinModalState.pendingHash = "";
  _pinNoktalariniGuncelle(pinModalDots, 0);
  if (pinModalError) {
    pinModalError.hidden = true;
    pinModalError.textContent = "";
  }
  if (pinSetupNotice) {
    pinSetupNotice.hidden = mode !== "setup";
  }
  if (pinStepKeypadWrap) pinStepKeypadWrap.hidden = false;
  if (pinRecoveryForm) pinRecoveryForm.hidden = true;
  if (pinModalTitle) {
    pinModalTitle.textContent = t(
      lang,
      pinModalState.step === "verify" ? "budgetLock.currentPinTitle" : "budgetLock.setPinTitle"
    );
  }
  pinModal.hidden = false;
}

function pinPenceresiniKapat() {
  if (pinModal) pinModal.hidden = true;
  pinModalState.buffer = "";
  pinModalState.firstPin = "";
  pinModalState.pendingHash = "";
  if (pinStepKeypadWrap) pinStepKeypadWrap.hidden = false;
  if (pinRecoveryForm) pinRecoveryForm.hidden = true;
}

async function _pinKurulumuTamamla(soru = "", cevap = "") {
  const lang = aktifDil();
  state.data.settings.budgetLockEnabled = true;
  state.data.settings.budgetPinHash = pinModalState.pendingHash;
  if (soru.trim() && cevap.trim() && typeof kurtarmaOzetle === "function") {
    state.data.settings.budgetRecoveryQ = soru.trim().slice(0, 80);
    state.data.settings.budgetRecoveryAHash = await kurtarmaOzetle(cevap, aktifLocale());
  } else if (pinModalState.mode === "setup") {
    state.data.settings.budgetRecoveryQ = "";
    state.data.settings.budgetRecoveryAHash = "";
  }
  if (typeof butceKilidiniAc === "function") butceKilidiniAc();
  pinPenceresiniKapat();
  ekraniGuncelle();
  await pastelAlert({
    title: t(lang, "budgetLock.sectionTitle"),
    message: t(lang, "budgetLock.pinSaved"),
  });
}

async function _pinModalBasamakEkle(tus) {
  const lang = aktifDil();
  if (pinModalState.step === "recovery") return;
  if (tus === "back") {
    pinModalState.buffer = pinModalState.buffer.slice(0, -1);
    _pinNoktalariniGuncelle(pinModalDots, pinModalState.buffer.length);
    if (pinModalError) pinModalError.hidden = true;
    return;
  }
  if (!/^\d$/.test(tus) || pinModalState.buffer.length >= 4) return;
  pinModalState.buffer += tus;
  _pinNoktalariniGuncelle(pinModalDots, pinModalState.buffer.length);
  if (pinModalError) pinModalError.hidden = true;
  if (pinModalState.buffer.length < 4) return;

  const girilen = pinModalState.buffer;
  pinModalState.buffer = "";

  if (pinModalState.step === "verify") {
    const hash = await pinOzetle(girilen);
    if (hash !== state.data.settings.budgetPinHash) {
      _pinNoktalariniGuncelle(pinModalDots, 0);
      if (pinModalError) {
        pinModalError.textContent = t(lang, "budgetLock.pinWrong");
        pinModalError.hidden = false;
      }
      return;
    }
    if (pinModalState.mode === "disable") {
      state.data.settings.budgetLockEnabled = false;
      state.data.settings.budgetPinHash = "";
      state.data.settings.budgetRecoveryQ = "";
      state.data.settings.budgetRecoveryAHash = "";
      if (typeof butceKilidiniAc === "function") butceKilidiniAc();
      pinPenceresiniKapat();
      ekraniGuncelle();
      await pastelAlert({
        title: t(lang, "budgetLock.sectionTitle"),
        message: t(lang, "budgetLock.pinDisabled"),
      });
      return;
    }
    // "change" modunda yeni PIN adımına geç
    pinModalState.step = "new";
    if (pinModalTitle) pinModalTitle.textContent = t(lang, "budgetLock.setPinTitle");
    _pinNoktalariniGuncelle(pinModalDots, 0);
    return;
  }

  if (pinModalState.step === "new") {
    pinModalState.firstPin = girilen;
    pinModalState.step = "confirm";
    if (pinModalTitle) pinModalTitle.textContent = t(lang, "budgetLock.confirmPinTitle");
    _pinNoktalariniGuncelle(pinModalDots, 0);
    return;
  }

  if (pinModalState.step === "confirm") {
    if (girilen !== pinModalState.firstPin) {
      pinModalState.step = "new";
      pinModalState.firstPin = "";
      if (pinModalTitle) pinModalTitle.textContent = t(lang, "budgetLock.setPinTitle");
      _pinNoktalariniGuncelle(pinModalDots, 0);
      if (pinModalError) {
        pinModalError.textContent = t(lang, "budgetLock.pinMismatch");
        pinModalError.hidden = false;
      }
      return;
    }
    pinModalState.pendingHash = await pinOzetle(girilen);
    // İlk kurulumda (veya henüz kurtarma sorusu yoksa) kurtarma sorusu adımına geç
    if (pinModalState.mode === "setup" || !state.data.settings.budgetRecoveryAHash) {
      pinModalState.step = "recovery";
      if (pinModalTitle) pinModalTitle.textContent = t(lang, "budgetLock.recoverySetupTitle");
      if (pinSetupNotice) pinSetupNotice.hidden = false;
      if (pinStepKeypadWrap) pinStepKeypadWrap.hidden = true;
      if (pinRecoveryForm) {
        pinRecoveryForm.hidden = false;
        if (pinRecoveryQInput) pinRecoveryQInput.value = state.data.settings.budgetRecoveryQ || "";
        if (pinRecoveryAInput) pinRecoveryAInput.value = "";
        if (pinRecoveryQInput) pinRecoveryQInput.focus();
      }
      return;
    }
    await _pinKurulumuTamamla();
  }
}

if (pinRecoveryForm) {
  pinRecoveryForm.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    await _pinKurulumuTamamla(pinRecoveryQInput?.value || "", pinRecoveryAInput?.value || "");
  });
}
if (pinRecoverySkipBtn) {
  pinRecoverySkipBtn.addEventListener("click", async () => {
    await _pinKurulumuTamamla("", "");
  });
}

if (closePinModalBtn) closePinModalBtn.addEventListener("click", pinPenceresiniKapat);
if (pinModalKeypad) {
  pinModalKeypad.addEventListener("click", (ev) => {
    const btn = ev.target.closest("[data-pin-key]");
    if (btn) _pinModalBasamakEkle(btn.dataset.pinKey);
  });
}

if (budgetPinKeypad) {
  budgetPinKeypad.addEventListener("click", async (ev) => {
    const btn = ev.target.closest("[data-pin-key]");
    if (!btn) return;
    const lang = aktifDil();
    const bekleme = typeof pinKilitBeklemeSaniyesi === "function" ? pinKilitBeklemeSaniyesi() : 0;
    if (bekleme > 0) {
      if (budgetPinError) {
        budgetPinError.textContent = t(lang, "budgetLock.pinCooldown", { sec: bekleme });
        budgetPinError.hidden = false;
      }
      return;
    }

    const tus = btn.dataset.pinKey;
    if (tus === "back") {
      budgetUnlockBuffer = budgetUnlockBuffer.slice(0, -1);
      _pinNoktalariniGuncelle(budgetPinDots, budgetUnlockBuffer.length);
      if (budgetPinError) budgetPinError.hidden = true;
      return;
    }
    if (!/^\d$/.test(tus) || budgetUnlockBuffer.length >= 4) return;
    budgetUnlockBuffer += tus;
    _pinNoktalariniGuncelle(budgetPinDots, budgetUnlockBuffer.length);
    if (budgetPinError) budgetPinError.hidden = true;

    if (budgetUnlockBuffer.length === 4) {
      const denenen = budgetUnlockBuffer;
      budgetUnlockBuffer = "";
      const hash = await pinOzetle(denenen);
      if (hash === state.data.settings.budgetPinHash) {
        _pinNoktalariniGuncelle(budgetPinDots, 0);
        butceKilidiniAc();
        butceEkraniniCiz();
        ustBilgiyiGuncelle();
      } else {
        _pinNoktalariniGuncelle(budgetPinDots, 0);
        const durum = typeof pinHataliDenemeKaydet === "function"
          ? pinHataliDenemeKaydet()
          : { locked: false, seconds: 0 };
        if (budgetPinError) {
          budgetPinError.textContent = durum.locked
            ? t(lang, "budgetLock.pinCooldown", { sec: durum.seconds })
            : t(lang, "budgetLock.pinWrong");
          budgetPinError.hidden = false;
        }
      }
    }
  });
}

async function _sadeceButceVeKilidiSifirla() {
  const lang = aktifDil();
  const onay1 = await pastelConfirm({
    title: t(lang, "budgetLock.forgotResetTitle"),
    message: t(lang, "budgetLock.forgotResetMsg"),
  });
  if (!onay1) return;

  const onay2 = await pastelConfirm({
    title: t(lang, "budgetLock.forgotResetTitle"),
    message: t(lang, "budgetLock.forgotResetConfirm2"),
  });
  if (!onay2) return;

  // Yalnızca Bütçe verilerini ve kilidi sıfırla; Yapılacaklar, Alışveriş ve Notlar'a hiç dokunma!
  state.data.budget = varsayilanButceVerisi();
  state.data.settings.budgetLockEnabled = false;
  state.data.settings.budgetPinHash = "";
  state.data.settings.budgetRecoveryQ = "";
  state.data.settings.budgetRecoveryAHash = "";
  budgetUI.selectedMonthKey = null;
  budgetUnlockBuffer = "";
  _pinNoktalariniGuncelle(budgetPinDots, 0);
  if (typeof butceKilidiniAc === "function") butceKilidiniAc();
  ekraniGuncelle();
  await pastelAlert({
    title: t(lang, "budgetLock.forgotResetTitle"),
    message: t(lang, "budgetLock.forgotResetDone"),
  });
}

if (budgetForgotPinBtn) {
  budgetForgotPinBtn.addEventListener("click", async () => {
    const lang = aktifDil();
    const kurtarmaVar = Boolean(
      state.data.settings.budgetRecoveryQ && state.data.settings.budgetRecoveryAHash
    );
    if (kurtarmaVar) {
      const secim = await pastelChoice({
        title: t(lang, "budgetLock.forgotPinBtn"),
        message: t(lang, "budgetLock.forgotChoiceMsg"),
        options: [
          { value: "recovery", label: t(lang, "budgetLock.forgotTryRecoveryBtn"), tone: "primary" },
          { value: "reset", label: t(lang, "budgetLock.forgotResetBtn"), tone: "danger" },
        ],
      });
      if (secim === "recovery") {
        const cevap = await pastelPrompt({
          title: t(lang, "budgetLock.recoverySetupTitle"),
          message: t(lang, "budgetLock.forgotPromptMsg", {
            question: state.data.settings.budgetRecoveryQ,
          }),
          defaultValue: "",
        });
        if (!cevap) return;
        const eslesti =
          typeof kurtarmaCevabiDogrula === "function"
            ? await kurtarmaCevabiDogrula(cevap, state.data.settings.budgetRecoveryAHash, aktifLocale())
            : (await kurtarmaOzetle(cevap, aktifLocale())) === state.data.settings.budgetRecoveryAHash;
        if (eslesti) {
          butceKilidiniAc();
          ekraniGuncelle();
          await pastelAlert({
            title: t(lang, "budgetLock.sectionTitle"),
            message: t(lang, "budgetLock.forgotUnlockedMsg"),
          });
          pinPenceresiniAc("setup");
        } else {
          await pastelAlert({
            title: t(lang, "budgetLock.sectionTitle"),
            message: t(lang, "budgetLock.forgotWrongAnswer"),
          });
        }
        return;
      }
      if (secim === "reset") {
        await _sadeceButceVeKilidiSifirla();
      }
      return;
    }

    await _sadeceButceVeKilidiSifirla();
  });
}

if (setupBudgetLockBtn) {
  setupBudgetLockBtn.addEventListener("click", () => {
    if (typeof isFeatureUnlocked === "function" && !isFeatureUnlocked("budget_lock")) {
      plusPenceresiniAc(null);
      return;
    }
    pinPenceresiniAc("setup");
  });
}
if (changeBudgetPinBtn) {
  changeBudgetPinBtn.addEventListener("click", () => pinPenceresiniAc("change"));
}
if (disableBudgetLockBtn) {
  disableBudgetLockBtn.addEventListener("click", () => pinPenceresiniAc("disable"));
}

// ==================== TAKVİM SAAT / HATIRLATMA / TEKRAR PENCERESİ ====================
function takvimTekrarUfukBilgisiniGuncelle() {
  if (!calRepeatHorizonHint || !calEventRepeatSelect) return;
  const lang = aktifDil();
  const val = calEventRepeatSelect.value || "none";
  const harita = {
    daily: "reminders.repeatHorizonDaily",
    weekly: "reminders.repeatHorizonWeekly",
    monthly: "reminders.repeatHorizonMonthly",
    yearly: "reminders.repeatHorizonYearly",
  };
  if (harita[val]) {
    calRepeatHorizonHint.textContent = `ℹ️ ${t(lang, harita[val])}`;
    calRepeatHorizonHint.hidden = false;
  } else {
    calRepeatHorizonHint.hidden = true;
  }
}

function takvimKaydiRengiSec(renk) {
  state.editingCalColor = renk || "";
  calEventColorBtns.forEach((b) => {
    b.classList.toggle("is-selected", (b.dataset.calColor || "") === state.editingCalColor);
  });
}

calEventColorBtns.forEach((btn) => {
  btn.addEventListener("click", () => takvimKaydiRengiSec(btn.dataset.calColor || ""));
});
if (calEventRepeatSelect) {
  calEventRepeatSelect.addEventListener("change", takvimTekrarUfukBilgisiniGuncelle);
}

function takvimKaydiPenceresiniAc(gorev = null) {
  if (!calEventModal) return;
  const lang = aktifDil();
  const plusAcik =
    typeof isFeatureUnlocked === "function" ? isFeatureUnlocked("calendar_reminders") : true;

  if (gorev) {
    state.editingCalEventId = gorev.id;
    calEventModalTitle.textContent = t(lang, "reminders.modalEditTitle");
    calEventTextInput.value = gorev.text || "";
    calEventDateInput.value = gorev.date || state.calSelectedDate;
    calEventTimeInput.value = gorev.time || "";
    calEventRemindSelect.value =
      gorev.remindBefore !== null && gorev.remindBefore !== undefined
        ? String(gorev.remindBefore)
        : "";
    calEventRepeatSelect.value = gorev.repeat || "none";
    takvimKaydiRengiSec(gorev.color || "");
    deleteCalEventBtn.hidden = false;
  } else {
    state.editingCalEventId = null;
    calEventModalTitle.textContent = t(lang, "reminders.modalNewTitle");
    calEventTextInput.value = calDayInput ? calDayInput.value.trim() : "";
    calEventDateInput.value = state.calSelectedDate;
    calEventTimeInput.value = "";
    calEventRemindSelect.value = plusAcik ? "0" : "";
    calEventRepeatSelect.value = "none";
    takvimKaydiRengiSec("");
    deleteCalEventBtn.hidden = true;
  }

  takvimTekrarUfukBilgisiniGuncelle();
  if (calEventPlusHint) calEventPlusHint.hidden = plusAcik;
  calEventModal.hidden = false;
  calEventTextInput.focus();
}

function takvimKaydiPenceresiniKapat() {
  if (calEventModal) calEventModal.hidden = true;
  state.editingCalEventId = null;
}

if (calAddDetailedBtn) {
  calAddDetailedBtn.addEventListener("click", () => {
    const plusAcik =
      typeof isFeatureUnlocked === "function" ? isFeatureUnlocked("calendar_reminders") : true;
    if (!plusAcik) {
      plusPenceresiniAc(null);
      return;
    }
    takvimKaydiPenceresiniAc(null);
  });
}
if (closeCalEventModalBtn) closeCalEventModalBtn.addEventListener("click", takvimKaydiPenceresiniKapat);
if (cancelCalEventBtn) cancelCalEventBtn.addEventListener("click", takvimKaydiPenceresiniKapat);

if (deleteCalEventBtn) {
  deleteCalEventBtn.addEventListener("click", async () => {
    const hedef = state.data.todos.find((g) => g.id === state.editingCalEventId);
    takvimKaydiPenceresiniKapat();
    if (hedef) await gorevSil(hedef);
  });
}

if (calEventForm) {
  calEventForm.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const lang = aktifDil();
    const text = calEventTextInput.value.trim().slice(0, 140);
    const date = calEventDateInput.value || state.calSelectedDate;
    const time = calEventTimeInput.value || "";
    const remindVal = calEventRemindSelect.value;
    const repeat = calEventRepeatSelect.value || "none";
    if (!text) return;

    const plusAcik =
      typeof isFeatureUnlocked === "function" ? isFeatureUnlocked("calendar_reminders") : true;
    const plusGerektirir = Boolean(time || remindVal !== "" || repeat !== "none");
    if (plusGerektirir && !plusAcik) {
      takvimKaydiPenceresiniKapat();
      plusPenceresiniAc(null);
      return;
    }

    const remindBefore = time && remindVal !== "" ? Number(remindVal) : null;
    if (remindBefore !== null && typeof bildirimIzniIste === "function") {
      const izinVar = await bildirimIzniIste(lang);
      if (!izinVar && window.Capacitor?.isNativePlatform?.()) {
        await pastelAlert({
          title: t(lang, "reminders.notifTitle"),
          message: t(lang, "reminders.permDeniedMsg"),
        });
      }
    }

    if (state.editingCalEventId) {
      const mevcut = state.data.todos.find((g) => g.id === state.editingCalEventId);
      let kapsam = "single";
      if (mevcut?.seriesId) {
        kapsam = await pastelChoice({
          title: t(lang, "reminders.editScopeTitle"),
          message: t(lang, "reminders.editScopeMsg"),
          options: [
            { value: "single", label: t(lang, "reminders.editOnlyThis"), tone: "secondary" },
            { value: "future", label: t(lang, "reminders.editFuture"), tone: "primary" },
          ],
        });
        if (!kapsam) return;
      }
      state.data.todos = takvimKaydiGuncelle(
        state.data.todos,
        state.editingCalEventId,
        { text, date, time, remindBefore, repeat, color: state.editingCalColor, idGen: yeniId },
        kapsam
      );
    } else {
      takvimKaydiOlustur(state.data.todos, {
        text,
        date,
        time,
        remindBefore,
        repeat,
        color: state.editingCalColor,
        idGen: yeniId,
      });
      if (calDayInput) calDayInput.value = "";
    }

    state.calSelectedDate = date;
    state.calMonthKey = date.slice(0, 7);
    takvimKaydiPenceresiniKapat();
    akilliSiralamaUygula("todo");
    ekraniGuncelle();
  });
}

// ==================== MOBİL KLAVYE ALT MENÜ KORUMASI (ANDROID & iPHONE) ====================
(function mobilKlavyeKorumasiniBaslat() {
  let bazYukseklik = window.innerHeight || 0;
  const yaziOdakliMi = () => {
    const el = document.activeElement;
    if (!el) return false;
    const tag = el.tagName;
    if (tag === "TEXTAREA") return true;
    if (tag === "INPUT") {
      const tip = (el.type || "text").toLowerCase();
      return !["checkbox", "radio", "button", "submit", "file", "range", "color"].includes(tip);
    }
    return false;
  };
  const guncelle = () => {
    const vvH = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    if (!yaziOdakliMi() && vvH > bazYukseklik) bazYukseklik = vvH;
    const klavyeAcik = yaziOdakliMi() && bazYukseklik - vvH > 130;
    document.body.classList.toggle("keyboard-open", klavyeAcik);
  };
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", guncelle);
  }
  window.addEventListener("orientationchange", () => {
    setTimeout(() => {
      bazYukseklik = window.visualViewport ? window.visualViewport.height : window.innerHeight;
      guncelle();
    }, 300);
  });
  document.addEventListener("focusin", () => setTimeout(guncelle, 60));
  document.addEventListener("focusout", () => {
    setTimeout(() => {
      if (!yaziOdakliMi()) document.body.classList.remove("keyboard-open");
    }, 120);
  });
})();

// ==================== BAŞLAT ====================
butceOlaylariniBagla();
sekmeyeGec(state.activeTab);

// Organik açılış ses motoru (görsellerle tek zaman çizelgesinde birebir kilitli)
let aktifSplashSesCtx = null;
let aktifSplashZamanlayicilar = [];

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

function acilisSesMotoruHazirla() {
  if (state.data.settings.splashSound === false) {
    return Promise.resolve(null);
  }
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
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
`;

function ilkAcilisGizlilikKartiniGoster() {
  if (!privacyWelcomeModal) return;
  if (state.data.settings.privacyAcknowledged) return;
  privacyWelcomeModal.hidden = false;
  if (privacyAcceptBtn) privacyAcceptBtn.focus();
}

function acilisAnimasyonunuOynat(tekrar = false) {
  let splash = document.getElementById("app-splash");
  if (tekrar) {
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
    if (!tekrar) ilkAcilisGizlilikKartiniGoster();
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
      if (!tekrar) ilkAcilisGizlilikKartiniGoster();
    }, 440);
  };

  splash.addEventListener("click", kapat, { once: true });
  const azaltilmis = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  if (azaltilmis) {
    splash.classList.add("step-paper", "step-deer", "step-noko", "step-notes");
    aktifSplashZamanlayicilar.push(setTimeout(kapat, 320));
    return;
  }

  // Ses motoru uyandıktan sonra görsel + ses adımlarını aynı milisaniyede tetikle
  acilisSesMotoruHazirla().then((ses) => {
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

acilisAnimasyonunuOynat(false);

// Web / iPhone Safari "Ana Ekrana Ekle" çevrimdışı desteği (yerel APK'da çalışmaz)
if (
  "serviceWorker" in navigator &&
  !window.Capacitor?.isNativePlatform?.() &&
  (window.location.protocol === "https:" || window.location.hostname === "localhost")
) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
