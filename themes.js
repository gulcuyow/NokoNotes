// NokoNotes — 42 Temalık Veri Odaklı Tema Kataloğu ve Yüksek Kontrastlı Pigment Motoru
// 6 temel tema (Gündüz, Gece, 4 Mevsim) + 1 ücretsiz Renk Körlüğü Dostu erişilebilir tema
// + 35 NokoNotes Plus koleksiyon teması (2027 Özel, Doğa, Gece/Uzay, Kırtasiye, Canlı, Özel Gün, 18 Dünya Ülkesi)

const THEME_GROUPS = [
  { id: "free", icon: "🌿", labelKey: "profile.themeGroups.free" },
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
  // ---- ERİŞİLEBİLİRLİK (HER ZAMAN ÜCRETSİZ — Ücretsiz sekmesinde hemen görünür) ----
  {
    id: "colorblind",
    group: "free",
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

  // ---- DÜNYA ÜLKELERİ (18 PALET — Tüm dillerde resmi ülke adlarıyla) ----
  {
    id: "tr_istanbul",
    group: "world",
    tier: "plus",
    isDark: false,
    icon: "🇹🇷",
    names: { tr: "Türkiye", en: "Turkey", de: "Türkei", fr: "Turquie", es: "Turquía", ja: "トルコ", it: "Turchia" },
    colors: ["#F0EBE0", "#4DA8AC", "#1E5599", "#C77D4D", "#D4AF37"],
  },
  {
    id: "it_tuscany",
    group: "world",
    tier: "plus",
    isDark: false,
    icon: "🇮🇹",
    names: { tr: "İtalya", en: "Italy", de: "Italien", fr: "Italie", es: "Italia", ja: "イタリア", it: "Italia" },
    colors: ["#EDDFC6", "#C68F58", "#3F5E47", "#9C3E2E", "#722F37"],
  },
  {
    id: "gr_aegean",
    group: "world",
    tier: "plus",
    isDark: false,
    icon: "🇬🇷",
    names: { tr: "Yunanistan", en: "Greece", de: "Griechenland", fr: "Grèce", es: "Grecia", ja: "ギリシャ", it: "Grecia" },
    colors: ["#F8F4EE", "#9CA38F", "#005EB8", "#B85B40", "#3E6B47"],
  },
  {
    id: "fr_paris",
    group: "world",
    tier: "plus",
    isDark: false,
    icon: "🇫🇷",
    names: { tr: "Fransa", en: "France", de: "Frankreich", fr: "France", es: "Francia", ja: "フランス", it: "Francia" },
    colors: ["#E5DDC8", "#7E8A93", "#4A5568", "#F37021", "#5C2E2A"],
  },
  {
    id: "gb_london",
    group: "world",
    tier: "plus",
    isDark: false,
    icon: "🇬🇧",
    names: { tr: "İngiltere", en: "United Kingdom", de: "Vereinigtes Königreich", fr: "Royaume-Uni", es: "Reino Unido", ja: "イギリス", it: "Regno Unito" },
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
    names: { tr: "İsveç", en: "Sweden", de: "Schweden", fr: "Suède", es: "Suecia", ja: "スウェーデン", it: "Svezia" },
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
  "--bg-desk", "--desk-dot", "--bg-paper", "--bg-surface", "--bg-subtle", "--bg-done",
  "--paper-dot", "--border-soft",
  "--text-main", "--text-muted", "--note-text",
  "--pastel-yellow", "--pastel-yellow-border", "--accent-yellow", "--btn-notes-bg", "--btn-notes-text",
  "--pastel-lilac", "--pastel-lilac-border", "--accent-lilac",
  "--pastel-mint", "--pastel-mint-border", "--accent-mint",
  "--pastel-peach", "--pastel-peach-border", "--accent-budget",
  "--composer-todo-bg", "--composer-shop-bg",
  "--note-yellow", "--note-yellow-border",
  "--note-lilac", "--note-lilac-border",
  "--note-mint", "--note-mint-border",
  "--note-peach", "--note-peach-border",
  "--danger", "--danger-soft",
  "--splash-bg", "--splash-card", "--splash-card-border", "--splash-ink",
];

function dinamikTemaDegiskenleriniTemizle(rootEl) {
  DINAMIK_TEMA_DEGISKENLERI.forEach((prop) => rootEl.style.removeProperty(prop));
  rootEl.style.removeProperty("color-scheme");
}

// Ekstra temalar için dış zemin, defter kâğıdı, kart ve butonları tamamen uyumlu renklendirir
function dinamikTemaUygula(temaId, statusMetaEl) {
  const root = document.documentElement;
  const meta = EXTRA_THEME_CATALOG.find((th) => th.id === temaId);

  if (!meta) {
    dinamikTemaDegiskenleriniTemizle(root);
    root.style.colorScheme = temaId === "night" ? "dark" : "light";
    return null;
  }

  const [c1, c2, c3, c4, c5] = meta.colors;
  const isDark = Boolean(meta.isDark);
  root.style.colorScheme = isDark ? "dark" : "light";

  let vars;
  if (meta.customPalette) {
    const p = meta.customPalette;
    const deskBg = _mixHex(p.secondary, "#ffffff", 0.72);
    const paperBg = _mixHex(p.secondary, "#ffffff", 0.86);
    vars = {
      "--bg-desk": deskBg,
      "--desk-dot": _mixHex(p.primary, deskBg, 0.6),
      "--bg-paper": paperBg,
      "--bg-surface": p.surfaceBg,
      "--bg-subtle": p.subtleBg,
      "--bg-done": _mixHex(p.secondary, "#ffffff", 0.88),
      "--paper-dot": _mixHex(p.primary, paperBg, 0.78),
      "--border-soft": p.borderSoft,
      "--text-main": p.textMain,
      "--text-muted": p.textMuted,
      "--note-text": p.textMain,
      "--pastel-yellow": _mixHex(p.warm, "#ffffff", 0.82),
      "--pastel-yellow-border": _mixHex(p.warm, "#ffffff", 0.45),
      "--accent-yellow": _mixHex(p.warm, "#3d2600", 0.35),
      "--btn-notes-bg": p.warm,
      "--btn-notes-text": "#1a1400",
      "--pastel-lilac": _mixHex(p.secondary, "#ffffff", 0.78),
      "--pastel-lilac-border": _mixHex(p.secondary, "#ffffff", 0.42),
      "--accent-lilac": p.primary,
      "--pastel-mint": _mixHex(p.success, "#ffffff", 0.82),
      "--pastel-mint-border": _mixHex(p.success, "#ffffff", 0.46),
      "--accent-mint": p.success,
      "--pastel-peach": _mixHex(p.danger, "#ffffff", 0.84),
      "--pastel-peach-border": _mixHex(p.danger, "#ffffff", 0.48),
      "--accent-budget": p.danger,
      "--composer-todo-bg": `linear-gradient(180deg, ${_mixHex(p.secondary, "#ffffff", 0.84)} 0%, ${p.surfaceBg} 100%)`,
      "--composer-shop-bg": `linear-gradient(180deg, ${_mixHex(p.success, "#ffffff", 0.86)} 0%, ${p.surfaceBg} 100%)`,
      "--note-yellow": "#fff4d6",
      "--note-yellow-border": "#e6b84d",
      "--note-lilac": "#e4f2fc",
      "--note-lilac-border": "#7abde8",
      "--note-mint": "#dff5ec",
      "--note-mint-border": "#5cc49c",
      "--note-peach": "#fde9dc",
      "--note-peach-border": "#e69464",
      "--danger": p.danger,
      "--danger-soft": _mixHex(p.danger, "#ffffff", 0.86),
      "--splash-bg": deskBg,
      "--splash-card": "#ffffff",
      "--splash-card-border": p.borderSoft,
      "--splash-ink": p.primary,
    };
  } else if (isDark) {
    const deskBg = _mixHex(c5, "#090b10", 0.48);
    const paperBg = _mixHex(c5, "#11141c", 0.28);
    const surfaceBg = _mixHex(c4, "#171b24", 0.42);
    const subtleBg = _mixHex(c3, "#1f2432", 0.48);
    const b1 = _ensureReadableAccent(c1, true);
    const b2 = _ensureReadableAccent(c2, true);
    const b3 = _ensureReadableAccent(c3, true);
    const b4 = _ensureReadableAccent(c4, true);
    vars = {
      "--bg-desk": deskBg,
      "--desk-dot": _mixHex(b1, deskBg, 0.72),
      "--bg-paper": paperBg,
      "--bg-surface": surfaceBg,
      "--bg-subtle": subtleBg,
      "--bg-done": _mixHex(c4, "#12151d", 0.56),
      "--paper-dot": _mixHex(b1, paperBg, 0.76),
      "--border-soft": _mixHex(b2, surfaceBg, 0.62),
      "--text-main": "#f2f0ec",
      "--text-muted": "#bbb6ad",
      "--note-text": "#e8e4dc",
      "--pastel-yellow": _mixHex(c1, paperBg, 0.72),
      "--pastel-yellow-border": _mixHex(b1, paperBg, 0.42),
      "--accent-yellow": b1,
      "--btn-notes-bg": b1,
      "--btn-notes-text": _contrastText(b1),
      "--pastel-lilac": _mixHex(c2, paperBg, 0.7),
      "--pastel-lilac-border": _mixHex(b2, paperBg, 0.42),
      "--accent-lilac": b2,
      "--pastel-mint": _mixHex(c3, paperBg, 0.7),
      "--pastel-mint-border": _mixHex(b3, paperBg, 0.42),
      "--accent-mint": b3,
      "--pastel-peach": _mixHex(c4, paperBg, 0.68),
      "--pastel-peach-border": _mixHex(b4, paperBg, 0.42),
      "--accent-budget": b1,
      "--composer-todo-bg": `linear-gradient(180deg, ${_mixHex(c2, surfaceBg, 0.78)} 0%, ${surfaceBg} 100%)`,
      "--composer-shop-bg": `linear-gradient(180deg, ${_mixHex(c3, surfaceBg, 0.78)} 0%, ${surfaceBg} 100%)`,
      "--note-yellow": _mixHex("#d4a843", paperBg, 0.76),
      "--note-yellow-border": _mixHex("#d4a843", paperBg, 0.46),
      "--note-lilac": _mixHex("#9b7ede", paperBg, 0.76),
      "--note-lilac-border": _mixHex("#9b7ede", paperBg, 0.46),
      "--note-mint": _mixHex("#4caf82", paperBg, 0.76),
      "--note-mint-border": _mixHex("#4caf82", paperBg, 0.46),
      "--note-peach": _mixHex("#e07a5f", paperBg, 0.76),
      "--note-peach-border": _mixHex("#e07a5f", paperBg, 0.46),
      "--danger": "#f28482",
      "--danger-soft": "#3a2124",
      "--splash-bg": paperBg,
      "--splash-card": surfaceBg,
      "--splash-card-border": _mixHex(b1, surfaceBg, 0.58),
      "--splash-ink": b1,
    };
  } else {
    // Temanın ana karakterini tüm defter fonuna yansıtan sıcak ve dengeli zeminler
    const deskBg = _luminance(c2) > 0.45 ? _mixHex(c2, "#ffffff", 0.45) : _mixHex(c2, "#f8f6f2", 0.68);
    const paperBg = _luminance(c1) > 0.65 ? _mixHex(c1, "#ffffff", 0.16) : _mixHex(c1, "#fcfbf8", 0.72);
    const surfaceBg = _mixHex(paperBg, "#ffffff", 0.68);
    const subtleBg = _mixHex(c2, "#ffffff", 0.72);
    const accent1 = _ensureReadableAccent(c3, false);
    const accent2 = _ensureReadableAccent(c4, false);
    const accent3 = _ensureReadableAccent(c5, false);
    const accent4 = _ensureReadableAccent(c2, false);
    vars = {
      "--bg-desk": deskBg,
      "--desk-dot": _mixHex(accent1, deskBg, 0.55),
      "--bg-paper": paperBg,
      "--bg-surface": surfaceBg,
      "--bg-subtle": subtleBg,
      "--bg-done": _mixHex(c1, paperBg, 0.55),
      "--paper-dot": _mixHex(accent1, paperBg, 0.74),
      "--border-soft": _mixHex(accent3, "#ffffff", 0.66),
      "--text-main": "#23201c",
      "--text-muted": "#5a544c",
      "--note-text": "#2e2a25",
      "--pastel-yellow": _mixHex(c1, "#ffffff", 0.52),
      "--pastel-yellow-border": _mixHex(c2, "#ffffff", 0.36),
      "--accent-yellow": accent4,
      "--btn-notes-bg": accent2,
      "--btn-notes-text": _contrastText(accent2),
      "--pastel-lilac": _mixHex(c3, "#ffffff", 0.78),
      "--pastel-lilac-border": _mixHex(c3, "#ffffff", 0.48),
      "--accent-lilac": accent1,
      "--pastel-mint": _mixHex(c5, "#ffffff", 0.8),
      "--pastel-mint-border": _mixHex(c5, "#ffffff", 0.48),
      "--accent-mint": accent3,
      "--pastel-peach": _mixHex(c4, "#ffffff", 0.78),
      "--pastel-peach-border": _mixHex(c4, "#ffffff", 0.48),
      "--accent-budget": accent2,
      "--composer-todo-bg": `linear-gradient(180deg, ${_mixHex(c3, "#ffffff", 0.86)} 0%, ${surfaceBg} 100%)`,
      "--composer-shop-bg": `linear-gradient(180deg, ${_mixHex(c5, "#ffffff", 0.86)} 0%, ${surfaceBg} 100%)`,
      "--note-yellow": "#f5edd6",
      "--note-yellow-border": "#e0d1a8",
      "--note-lilac": "#ebe7f2",
      "--note-lilac-border": "#d2c8e0",
      "--note-mint": "#e3efe7",
      "--note-mint-border": "#c2d9c9",
      "--note-peach": "#f5e5dd",
      "--note-peach-border": "#e1c3b4",
      "--danger": "#b8443e",
      "--danger-soft": "#faebe9",
      "--splash-bg": deskBg,
      "--splash-card": surfaceBg,
      "--splash-card-border": _mixHex(c3, "#ffffff", 0.56),
      "--splash-ink": accent3,
    };
  }

  Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
  if (statusMetaEl) {
    statusMetaEl.setAttribute("content", vars["--bg-paper"]);
  }
  return vars["--bg-paper"];
}
