// NokoNotes — 42 Temalık Veri Odaklı Tema Kataloğu ve Yüksek Kontrastlı Pigment Motoru
// 6 temel tema (Gündüz, Gece, 4 Mevsim) + 1 ücretsiz Renk Körlüğü Dostu erişilebilir tema
// + 35 NokoNotes Plus koleksiyon teması (2027 Özel, Doğa, Gece/Uzay, Kırtasiye, Canlı, Özel Gün, 18 Dünya Ülkesi)

const THEME_GROUPS = [
  { id: "free", icon: "🌿", labelKey: "profile.themeGroups.free" },
  { id: "accessibility", icon: "👁️", labelKey: "profile.themeGroups.accessibility" },
  { id: "special2027", icon: "✨", labelKey: "profile.themeGroups.special2027" },
  { id: "nature", icon: "🌅", labelKey: "profile.themeGroups.nature" },
  { id: "cosmos", icon: "🌌", labelKey: "profile.themeGroups.cosmos" },
  { id: "craft", icon: "☕", labelKey: "profile.themeGroups.craft" },
  { id: "playful", icon: "🌈", labelKey: "profile.themeGroups.playful" },
  { id: "festive", icon: "🎄", labelKey: "profile.themeGroups.festive" },
  { id: "world", icon: "🌍", labelKey: "profile.themeGroups.world" },
];

// Tüm 36 yeni tema (1 ücretsiz erişilebilir + 35 Plus) tek veri tablosundan yönetilir (OCP)
const EXTRA_THEME_CATALOG = [
  // ---- ERİŞİLEBİLİRLİK (HER ZAMAN ÜCRETSİZ — Okabe-Ito Evrensel Renk Körlüğü Dostu Palet) ----
  {
    id: "colorblind",
    group: "accessibility",
    tier: "free",
    isDark: false,
    icon: "👁️",
    names: {
      tr: "Renk Körlüğü Dostu",
      en: "Colorblind Friendly",
      de: "Farbenblind-Freundlich",
      fr: "Adapté daltonisme",
      es: "Apto daltonismo",
      ja: "色覚バリアフリー",
      it: "Adatto daltonismo",
    },
    desc: {
      tr: "Kırmızı-yeşil karışmayan yüksek kontrastlı mavi ve turuncu palet",
      en: "High-contrast blue & orange palette safe for all color vision types",
      de: "Kontrastreiches Blau & Orange für alle Farbsehschwächen",
      fr: "Palette bleu & orange à fort contraste adaptée à tous",
      es: "Paleta azul y naranja de alto contraste para todo tipo de visión",
      ja: "すべての色覚タイプで見分けやすい青とオレンジの高コントラスト",
      it: "Palette blu e arancione ad alto contrasto per ogni daltonismo",
    },
    colors: ["#F8FAFC", "#56B4E9", "#0072B2", "#D55E00", "#E69F00"],
    customPalette: {
      pageBg: "#f6f9fc",
      surfaceBg: "#ffffff",
      subtleBg: "#ebf3fa",
      textMain: "#0f172a",
      textMuted: "#334155",
      borderSoft: "#cbd5e1",
      primary: "#0072B2",
      danger: "#D55E00",
      success: "#009E73",
      warm: "#E69F00",
      secondary: "#56B4E9",
      accentAlt: "#CC79A7",
    },
  },

  // ---- 2027 ÖZEL ----
  {
    id: "aqua2027",
    group: "special2027",
    tier: "plus",
    isDark: false,
    icon: "💎",
    names: { tr: "2027 Özel · Aqua", en: "2027 Special · Aqua", de: "2027 Spezial · Aqua", fr: "Spécial 2027 · Aqua", es: "Especial 2027 · Aqua", ja: "2027限定・アクア", it: "Speciale 2027 · Aqua" },
    colors: ["#85CED1", "#EBADAD", "#90CFB7", "#8DC9E5", "#D4B1DD"],
  },

  // ---- DOĞA & MANZARA ----
  {
    id: "sunset",
    group: "nature",
    tier: "plus",
    isDark: false,
    icon: "🌅",
    names: { tr: "Günbatımı", en: "Sunset", de: "Sonnenuntergang", fr: "Coucher de soleil", es: "Atardecer", ja: "サンセット", it: "Tramonto" },
    colors: ["#F8BD65", "#EC805B", "#DB5467", "#CD4888", "#B640B4"],
  },
  {
    id: "sky",
    group: "nature",
    tier: "plus",
    isDark: false,
    icon: "☁️",
    names: { tr: "Gökyüzü", en: "Sky", de: "Himmel", fr: "Ciel", es: "Cielo", ja: "スカイ", it: "Cielo" },
    colors: ["#C9EEFF", "#B6DAF6", "#9FBEE5", "#89A2D2", "#697FBC"],
  },
  {
    id: "ocean",
    group: "nature",
    tier: "plus",
    isDark: false,
    icon: "🌊",
    names: { tr: "Okyanus", en: "Ocean", de: "Ozean", fr: "Océan", es: "Océano", ja: "オーシャン", it: "Oceano" },
    colors: ["#8BE3CD", "#6ED1C5", "#54C9CC", "#3090A6", "#176684"],
  },
  {
    id: "nature",
    group: "nature",
    tier: "plus",
    isDark: false,
    icon: "🌿",
    names: { tr: "Doğa", en: "Nature", de: "Natur", fr: "Nature", es: "Naturaleza", ja: "ネイチャー", it: "Natura" },
    colors: ["#F1B45F", "#B9DA5D", "#84CC51", "#44AD40", "#068B47"],
  },
  {
    id: "earth",
    group: "nature",
    tier: "plus",
    isDark: false,
    icon: "🏜️",
    names: { tr: "Toprak", en: "Earth", de: "Erde", fr: "Terre", es: "Tierra", ja: "アース", it: "Terra" },
    colors: ["#D8CFA8", "#C5B38E", "#AF936F", "#946C50", "#744F3E"],
  },

  // ---- GECE & KOZMOS ----
  {
    id: "nightsky",
    group: "cosmos",
    tier: "plus",
    isDark: true,
    icon: "🌠",
    names: { tr: "Gökyüzü Gece", en: "Night Sky", de: "Nachthimmel", fr: "Ciel nocturne", es: "Cielo nocturno", ja: "夜空", it: "Cielo notturno" },
    colors: ["#673B90", "#413387", "#24216B", "#13245C", "#00204D"],
  },
  {
    id: "space",
    group: "cosmos",
    tier: "plus",
    isDark: true,
    icon: "🪐",
    names: { tr: "Uzay", en: "Deep Space", de: "Weltraum", fr: "Espace", es: "Espacio", ja: "宇宙", it: "Spazio" },
    colors: ["#A940B1", "#55248F", "#1D1776", "#091C64", "#00203B"],
  },

  // ---- KIRTASİYE & ZARİF ----
  {
    id: "coffee",
    group: "craft",
    tier: "plus",
    isDark: false,
    icon: "☕",
    names: { tr: "Kahve", en: "Coffee", de: "Kaffee", fr: "Café", es: "Café", ja: "コーヒー", it: "Caffè" },
    colors: ["#C09775", "#B67D61", "#9D6F47", "#774D32", "#5C3722"],
  },
  {
    id: "soft",
    group: "craft",
    tier: "plus",
    isDark: false,
    icon: "🪶",
    names: { tr: "Soft Keten", en: "Soft Linen", de: "Soft Leinen", fr: "Lin doux", es: "Lino suave", ja: "ソフトリネン", it: "Lino morbido" },
    colors: ["#F7F7E5", "#EDE9D4", "#E2D6BF", "#D6C7B2", "#CCB5A4"],
  },
  {
    id: "leather",
    group: "craft",
    tier: "plus",
    isDark: false,
    icon: "📓",
    names: { tr: "Deri Defter", en: "Leather Journal", de: "Leder-Notizbuch", fr: "Carnet cuir", es: "Cuaderno piel", ja: "レザー手帳", it: "Diario in pelle" },
    colors: ["#F6DCBA", "#E5C4A2", "#D6AA88", "#C49175", "#BB7B68"],
  },
  {
    id: "wedding",
    group: "craft",
    tier: "plus",
    isDark: false,
    icon: "💐",
    names: { tr: "Zarif İnci", en: "Pearl Blossom", de: "Perlenblüte", fr: "Perle douce", es: "Perla floral", ja: "パールブロッサム", it: "Perla fiorita" },
    colors: ["#F3EFE1", "#EDDFD5", "#E4CDCF", "#DDCADE", "#CFB9D2"],
  },

  // ---- NEŞELİ & CANLI ----
  {
    id: "rainbow",
    group: "playful",
    tier: "plus",
    isDark: false,
    icon: "🌈",
    names: { tr: "Gökkuşağı", en: "Rainbow", de: "Regenbogen", fr: "Arc-en-ciel", es: "Arcoíris", ja: "レインボー", it: "Arcobaleno" },
    colors: ["#46F644", "#F8C300", "#EF1E28", "#BD49EF", "#2FA2FF"],
  },
  {
    id: "happy",
    group: "playful",
    tier: "plus",
    isDark: false,
    icon: "😊",
    names: { tr: "Neşeli", en: "Happy", de: "Fröhlich", fr: "Joyeux", es: "Alegre", ja: "ハッピー", it: "Allegro" },
    colors: ["#F8A55F", "#CFEC75", "#75E26C", "#57F2C5", "#5FA6F2"],
  },
  {
    id: "gummies",
    group: "playful",
    tier: "plus",
    isDark: false,
    icon: "🍬",
    names: { tr: "Şekerleme", en: "Gummies", de: "Fruchtgummi", fr: "Bonbons", es: "Gominolas", ja: "グミキャンディ", it: "Caramelle" },
    colors: ["#A5EA72", "#F0C83B", "#E78B14", "#D13C2B", "#B2232B"],
  },

  // ---- ÖZEL GÜNLER ----
  {
    id: "newyear",
    group: "festive",
    tier: "plus",
    isDark: false,
    icon: "🎄",
    names: { tr: "Yeni Yıl", en: "New Year", de: "Neujahr", fr: "Nouvel An", es: "Año Nuevo", ja: "ニューイヤー", it: "Capodanno" },
    colors: ["#F8B229", "#EA4630", "#BB2528", "#146B3A", "#0B3D2E"],
  },
  {
    id: "halloween",
    group: "festive",
    tier: "plus",
    isDark: true,
    icon: "🎃",
    names: { tr: "Halloween", en: "Halloween", de: "Halloween", fr: "Halloween", es: "Halloween", ja: "ハロウィン", it: "Halloween" },
    colors: ["#F4A100", "#E8730C", "#7A3E9D", "#3E1F47", "#1A1423"],
  },

  // ---- DÜNYA ÜLKELERİ & BÖLGELERİ (18 PALET) ----
  {
    id: "tr_istanbul",
    group: "world",
    tier: "plus",
    isDark: false,
    icon: "🇹🇷",
    names: { tr: "İstanbul", en: "Istanbul", de: "Istanbul", fr: "Istanbul", es: "Estambul", ja: "イスタンブール", it: "Istanbul" },
    colors: ["#F0EBE0", "#4DA8AC", "#1E5599", "#C77D4D", "#D4AF37"],
  },
  {
    id: "it_tuscany",
    group: "world",
    tier: "plus",
    isDark: false,
    icon: "🇮🇹",
    names: { tr: "Toskana", en: "Tuscany", de: "Toskana", fr: "Toscane", es: "Toscana", ja: "トスカーナ", it: "Toscana" },
    colors: ["#EDDFC6", "#C68F58", "#3F5E47", "#9C3E2E", "#722F37"],
  },
  {
    id: "gr_aegean",
    group: "world",
    tier: "plus",
    isDark: false,
    icon: "🇬🇷",
    names: { tr: "Ege", en: "Aegean", de: "Ägäis", fr: "Égée", es: "Egeo", ja: "エーゲ海", it: "Egeo" },
    colors: ["#F8F4EE", "#9CA38F", "#005EB8", "#B85B40", "#3E6B47"],
  },
  {
    id: "fr_paris",
    group: "world",
    tier: "plus",
    isDark: false,
    icon: "🇫🇷",
    names: { tr: "Paris", en: "Paris", de: "Paris", fr: "Paris", es: "París", ja: "パリ", it: "Parigi" },
    colors: ["#E5DDC8", "#7E8A93", "#4A5568", "#F37021", "#5C2E2A"],
  },
  {
    id: "gb_london",
    group: "world",
    tier: "plus",
    isDark: false,
    icon: "🇬🇧",
    names: { tr: "Londra", en: "London", de: "London", fr: "Londres", es: "Londres", ja: "ロンドン", it: "Londra" },
    colors: ["#F2EFE9", "#5C7A5A", "#1C3F95", "#A4262C", "#0A2351"],
  },
  {
    id: "ie_ireland",
    group: "world",
    tier: "plus",
    isDark: false,
    icon: "🇮🇪",
    names: { tr: "İrlanda", en: "Ireland", de: "Irland", fr: "Irlande", es: "Irlanda", ja: "アイルランド", it: "Irlanda" },
    colors: ["#F0E8D2", "#8DA48A", "#169B62", "#604024", "#5A6770"],
  },
  {
    id: "se_nordic",
    group: "world",
    tier: "plus",
    isDark: false,
    icon: "🇸🇪",
    names: { tr: "İskandinavya", en: "Scandinavia", de: "Skandinavien", fr: "Scandinavie", es: "Escandinavia", ja: "北欧", it: "Scandinavia" },
    colors: ["#F4F0EA", "#D5C7A7", "#3D5B49", "#D3A6A0", "#A6CEDB"],
  },
  {
    id: "is_iceland",
    group: "world",
    tier: "plus",
    isDark: true,
    icon: "🇮🇸",
    names: { tr: "İzlanda", en: "Iceland", de: "Island", fr: "Islande", es: "Islandia", ja: "アイスランド", it: "Islanda" },
    colors: ["#75BBC1", "#9CA577", "#F2AEB5", "#E8DFCC", "#1A1B1F"],
  },
  {
    id: "jp_japan",
    group: "world",
    tier: "plus",
    isDark: false,
    icon: "🇯🇵",
    names: { tr: "Japonya", en: "Japan", de: "Japan", fr: "Japon", es: "Japón", ja: "日本", it: "Giappone" },
    colors: ["#F7F2E8", "#FBC4D0", "#2B4C7E", "#A52821", "#1A1A1A"],
  },
  {
    id: "kr_korea",
    group: "world",
    tier: "plus",
    isDark: false,
    icon: "🇰🇷",
    names: { tr: "Kore", en: "Korea", de: "Korea", fr: "Corée", es: "Corea", ja: "韓国", it: "Corea" },
    colors: ["#F5F5F2", "#F2C94C", "#1E68C1", "#C8242C", "#1F1F1F"],
  },
  {
    id: "cn_china",
    group: "world",
    tier: "plus",
    isDark: false,
    icon: "🇨🇳",
    names: { tr: "Çin", en: "China", de: "China", fr: "Chine", es: "China", ja: "中国", it: "Cina" },
    colors: ["#F4EFE6", "#9CB48F", "#1A4378", "#C0392B", "#5F9EA0"],
  },
  {
    id: "in_india",
    group: "world",
    tier: "plus",
    isDark: false,
    icon: "🇮🇳",
    names: { tr: "Hindistan", en: "India", de: "Indien", fr: "Inde", es: "India", ja: "インド", it: "India" },
    colors: ["#FFF8EC", "#FF9933", "#1B4F72", "#C2185B", "#138808"],
  },
  {
    id: "vn_vietnam",
    group: "world",
    tier: "plus",
    isDark: false,
    icon: "🇻🇳",
    names: { tr: "Vietnam", en: "Vietnam", de: "Vietnam", fr: "Vietnam", es: "Vietnam", ja: "ベトナム", it: "Vietnam" },
    colors: ["#F9F4E8", "#E8B647", "#3F8B7E", "#A52A2A", "#5F8D4E"],
  },
  {
    id: "ma_morocco",
    group: "world",
    tier: "plus",
    isDark: false,
    icon: "🇲🇦",
    names: { tr: "Fas", en: "Morocco", de: "Marokko", fr: "Maroc", es: "Marruecos", ja: "モロッコ", it: "Marocco" },
    colors: ["#F2EAD3", "#7BAFD4", "#6050DC", "#C75B3D", "#62A87C"],
  },
  {
    id: "eg_egypt",
    group: "world",
    tier: "plus",
    isDark: false,
    icon: "🇪🇬",
    names: { tr: "Mısır", en: "Egypt", de: "Ägypten", fr: "Égypte", es: "Egipto", ja: "エジプト", it: "Egitto" },
    colors: ["#EDE0C8", "#C1A36F", "#1F4287", "#A8201A", "#3D9970"],
  },
  {
    id: "mx_mexico",
    group: "world",
    tier: "plus",
    isDark: false,
    icon: "🇲🇽",
    names: { tr: "Meksika", en: "Mexico", de: "Mexiko", fr: "Mexique", es: "México", ja: "メキシコ", it: "Messico" },
    colors: ["#F4EBD0", "#FF8A1E", "#2A52BE", "#E4007C", "#A33340"],
  },
  {
    id: "br_brazil",
    group: "world",
    tier: "plus",
    isDark: false,
    icon: "🇧🇷",
    names: { tr: "Brezilya", en: "Brazil", de: "Brasilien", fr: "Brésil", es: "Brasil", ja: "ブラジル", it: "Brasile" },
    colors: ["#F7F4E8", "#FFCC29", "#1B6D3F", "#002776", "#E97132"],
  },
  {
    id: "au_australia",
    group: "world",
    tier: "plus",
    isDark: false,
    icon: "🇦🇺",
    names: { tr: "Avustralya", en: "Australia", de: "Australien", fr: "Australie", es: "Australia", ja: "オーストラリア", it: "Australia" },
    colors: ["#F2EFE1", "#7EA08C", "#0C1E3F", "#C9472B", "#3FBFB9"],
  },
];

// Renk yardımcı fonksiyonları (okunaklılık ve yüksek kontrast hesabı)
function _hexToRgb(hex) {
  const clean = String(hex || "#888888").replace("#", "").trim();
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [128, 128, 128];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function _rgbToHex(r, g, b) {
  const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}

function _mixHex(hexA, hexB, ratioB) {
  const a = _hexToRgb(hexA);
  const b = _hexToRgb(hexB);
  const w = Math.max(0, Math.min(1, ratioB));
  return _rgbToHex(
    a[0] + (b[0] - a[0]) * w,
    a[1] + (b[1] - a[1]) * w,
    a[2] + (b[2] - a[2]) * w
  );
}

function _luminance(hex) {
  const [r, g, b] = _hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function _contrastText(bgHex) {
  return _luminance(bgHex) > 0.44 ? "#1d1b18" : "#ffffff";
}

function _ensureReadableAccent(hex, isDark) {
  const lum = _luminance(hex);
  if (isDark) {
    return lum < 0.24 ? _mixHex(hex, "#ffffff", 0.48) : hex;
  }
  return lum > 0.42 ? _mixHex(hex, "#141414", 0.42) : hex;
}

function _tumTemalariAl() {
  const temel = (typeof THEMES !== "undefined" ? THEMES : []).map((th) => ({
    ...th,
    group: "free",
    isDark: th.id === "night",
  }));
  const ekstralar = EXTRA_THEME_CATALOG.map((th) => ({
    id: th.id,
    group: th.group,
    tier: th.tier,
    isDark: Boolean(th.isDark),
    icon: th.icon,
    preview: th.colors.slice(0, 4),
    colors: th.colors,
    names: th.names,
    desc: th.desc,
    customPalette: th.customPalette || null,
  }));
  return [...temel, ...ekstralar];
}

function temaMetaBul(temaId) {
  return _tumTemalariAl().find((th) => th.id === temaId) || _tumTemalariAl()[0];
}

function temaGecerliMi(temaId) {
  return _tumTemalariAl().some((th) => th.id === temaId);
}

function temaKoyuMu(temaId) {
  const meta = temaMetaBul(temaId);
  return Boolean(meta && meta.isDark);
}

function temaAdiniGetir(tema, lang) {
  if (tema.names) {
    const baseLang = lang === "en-GB" ? "en" : lang;
    return tema.names[baseLang] || tema.names.en || tema.names.tr || tema.id;
  }
  return typeof t === "function" ? t(lang, `profile.themes.${tema.id}.name`) : tema.id;
}

function temaAciklamasiniGetir(tema, lang) {
  if (tema.desc) {
    const baseLang = lang === "en-GB" ? "en" : lang;
    return tema.desc[baseLang] || tema.desc.en || tema.desc.tr || "";
  }
  if (!tema.names && typeof t === "function") {
    return t(lang, `profile.themes.${tema.id}.desc`);
  }
  return "";
}

const DINAMIK_TEMA_DEGISKENLERI = [
  "--bg-page", "--bg-surface", "--bg-subtle", "--paper-dot",
  "--text-main", "--text-muted", "--border-soft",
  "--btn-todo-bg", "--btn-todo-text",
  "--btn-shopping-bg", "--btn-shopping-text",
  "--btn-notes-bg", "--btn-notes-text",
  "--btn-budget-bg", "--btn-budget-text",
  "--pastel-lilac", "--pastel-lilac-border",
  "--pastel-mint", "--pastel-mint-border",
  "--pastel-yellow", "--pastel-yellow-border",
  "--pastel-peach", "--pastel-peach-border",
  "--accent-lilac", "--accent-mint", "--accent-yellow", "--accent-peach",
  "--danger", "--danger-soft",
  "--splash-bg", "--splash-card", "--splash-card-border", "--splash-ink",
];

function dinamikTemaDegiskenleriniTemizle(rootEl) {
  DINAMIK_TEMA_DEGISKENLERI.forEach((prop) => rootEl.style.removeProperty(prop));
  rootEl.style.removeProperty("color-scheme");
}

// Ekstra temalar için dengeli, göz yormayan yüksek kontrastlı CSS değişkenleri üretir
function dinamikTemaUygula(temaId, statusMetaEl) {
  const root = document.documentElement;
  const meta = EXTRA_THEME_CATALOG.find((th) => th.id === temaId);

  if (!meta) {
    dinamikTemaDegiskenleriniTemizle(root);
    if (temaId === "night") {
      root.style.colorScheme = "dark";
    } else {
      root.style.colorScheme = "light";
    }
    return null;
  }

  const [c1, c2, c3, c4, c5] = meta.colors;
  const isDark = Boolean(meta.isDark);
  root.style.colorScheme = isDark ? "dark" : "light";

  let vars;
  if (meta.customPalette) {
    const p = meta.customPalette;
    vars = {
      "--bg-page": p.pageBg,
      "--bg-surface": p.surfaceBg,
      "--bg-subtle": p.subtleBg,
      "--paper-dot": _mixHex(p.primary, p.pageBg, 0.78),
      "--text-main": p.textMain,
      "--text-muted": p.textMuted,
      "--border-soft": p.borderSoft,
      "--btn-todo-bg": p.primary,
      "--btn-todo-text": "#ffffff",
      "--btn-shopping-bg": p.success,
      "--btn-shopping-text": "#ffffff",
      "--btn-notes-bg": p.warm,
      "--btn-notes-text": "#1a1400",
      "--btn-budget-bg": p.danger,
      "--btn-budget-text": "#ffffff",
      "--pastel-lilac": _mixHex(p.secondary, "#ffffff", 0.8),
      "--pastel-lilac-border": _mixHex(p.secondary, "#ffffff", 0.45),
      "--pastel-mint": _mixHex(p.success, "#ffffff", 0.84),
      "--pastel-mint-border": _mixHex(p.success, "#ffffff", 0.5),
      "--pastel-yellow": _mixHex(p.warm, "#ffffff", 0.84),
      "--pastel-yellow-border": _mixHex(p.warm, "#ffffff", 0.52),
      "--pastel-peach": _mixHex(p.danger, "#ffffff", 0.86),
      "--pastel-peach-border": _mixHex(p.danger, "#ffffff", 0.52),
      "--accent-lilac": p.primary,
      "--accent-mint": p.success,
      "--accent-yellow": _mixHex(p.warm, "#3d2600", 0.35),
      "--accent-peach": p.danger,
      "--danger": p.danger,
      "--danger-soft": _mixHex(p.danger, "#ffffff", 0.86),
      "--splash-bg": _mixHex(p.primary, "#ffffff", 0.82),
      "--splash-card": "#ffffff",
      "--splash-card-border": p.borderSoft,
      "--splash-ink": p.primary,
    };
  } else if (isDark) {
    const pageBg = _mixHex(c5, "#0d0f14", 0.35);
    const surfaceBg = _mixHex(c4, "#151821", 0.42);
    const subtleBg = _mixHex(c3, "#1b202c", 0.48);
    const b1 = _ensureReadableAccent(c1, true);
    const b2 = _ensureReadableAccent(c2, true);
    const b3 = _ensureReadableAccent(c3, true);
    const b4 = _ensureReadableAccent(c4, true);
    vars = {
      "--bg-page": pageBg,
      "--bg-surface": surfaceBg,
      "--bg-subtle": subtleBg,
      "--paper-dot": _mixHex(b1, pageBg, 0.72),
      "--text-main": "#f2f0ec",
      "--text-muted": "#bbb6ad",
      "--border-soft": _mixHex(b2, surfaceBg, 0.65),
      "--btn-todo-bg": b1,
      "--btn-todo-text": _contrastText(b1),
      "--btn-shopping-bg": b2,
      "--btn-shopping-text": _contrastText(b2),
      "--btn-notes-bg": b3,
      "--btn-notes-text": _contrastText(b3),
      "--btn-budget-bg": b1,
      "--btn-budget-text": _contrastText(b1),
      "--pastel-lilac": _mixHex(c1, pageBg, 0.72),
      "--pastel-lilac-border": _mixHex(b1, pageBg, 0.45),
      "--pastel-mint": _mixHex(c2, pageBg, 0.72),
      "--pastel-mint-border": _mixHex(b2, pageBg, 0.45),
      "--pastel-yellow": _mixHex(c3, pageBg, 0.7),
      "--pastel-yellow-border": _mixHex(b3, pageBg, 0.45),
      "--pastel-peach": _mixHex(c4, pageBg, 0.68),
      "--pastel-peach-border": _mixHex(b4, pageBg, 0.45),
      "--accent-lilac": b1,
      "--accent-mint": b2,
      "--accent-yellow": b3,
      "--accent-peach": b4,
      "--danger": "#f28482",
      "--danger-soft": "#3a2124",
      "--splash-bg": pageBg,
      "--splash-card": surfaceBg,
      "--splash-card-border": _mixHex(b1, surfaceBg, 0.6),
      "--splash-ink": b1,
    };
  } else {
    const pageBg = _luminance(c1) > 0.72 ? _mixHex(c1, "#ffffff", 0.35) : _mixHex(c1, "#fcfbf8", 0.85);
    const surfaceBg = _mixHex(pageBg, "#ffffff", 0.72);
    const subtleBg = _mixHex(c2, "#ffffff", 0.8);
    const accent1 = _ensureReadableAccent(c3, false);
    const accent2 = _ensureReadableAccent(c4, false);
    const accent3 = _ensureReadableAccent(c5, false);
    const accent4 = _ensureReadableAccent(c2, false);
    vars = {
      "--bg-page": pageBg,
      "--bg-surface": surfaceBg,
      "--bg-subtle": subtleBg,
      "--paper-dot": _mixHex(accent1, pageBg, 0.78),
      "--text-main": "#23201c",
      "--text-muted": "#5d574f",
      "--border-soft": _mixHex(accent3, "#ffffff", 0.72),
      "--btn-todo-bg": accent1,
      "--btn-todo-text": _contrastText(accent1),
      "--btn-shopping-bg": accent3,
      "--btn-shopping-text": _contrastText(accent3),
      "--btn-notes-bg": accent2,
      "--btn-notes-text": _contrastText(accent2),
      "--btn-budget-bg": accent4,
      "--btn-budget-text": _contrastText(accent4),
      "--pastel-lilac": _mixHex(c3, "#ffffff", 0.84),
      "--pastel-lilac-border": _mixHex(c3, "#ffffff", 0.56),
      "--pastel-mint": _mixHex(c5, "#ffffff", 0.85),
      "--pastel-mint-border": _mixHex(c5, "#ffffff", 0.56),
      "--pastel-yellow": _mixHex(c1, "#ffffff", 0.76),
      "--pastel-yellow-border": _mixHex(c2, "#ffffff", 0.52),
      "--pastel-peach": _mixHex(c4, "#ffffff", 0.84),
      "--pastel-peach-border": _mixHex(c4, "#ffffff", 0.56),
      "--accent-lilac": accent1,
      "--accent-mint": accent3,
      "--accent-yellow": accent4,
      "--accent-peach": accent2,
      "--danger": "#b8443e",
      "--danger-soft": "#faebe9",
      "--splash-bg": _mixHex(c2, "#ffffff", 0.65),
      "--splash-card": surfaceBg,
      "--splash-card-border": _mixHex(c3, "#ffffff", 0.6),
      "--splash-ink": accent3,
    };
  }

  Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
  if (statusMetaEl) {
    statusMetaEl.setAttribute("content", vars["--bg-page"]);
  }
  return vars["--bg-page"];
}
