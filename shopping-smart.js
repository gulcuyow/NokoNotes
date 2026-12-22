/* ==========================================================================
   Akıllı Alışveriş Reyon / Kategori Sınıflandırıcısı (Çok Dilli)
   Ürün adından hangi reyon veya kategoriye ait olduğunu otomatik tahmin eder.
   ========================================================================== */

const SHOPPING_CATEGORIES = [
  { id: "produce",  icon: "🥬" },
  { id: "dairy",    icon: "🥛" },
  { id: "bakery",   icon: "🥖" },
  { id: "meat",     icon: "🥩" },
  { id: "pantry",   icon: "🍝" },
  { id: "drinks",   icon: "🧃" },
  { id: "cleaning", icon: "🧼" },
  { id: "care",     icon: "🧴" },
  { id: "home",     icon: "🏠" },
  { id: "books",    icon: "📚" },
  { id: "other",    icon: "📦" },
];

// 7 Dilde (TR, EN, IT, DE, FR, ES, JA) yaygın ürün anahtar kelimeleri
const CATEGORY_KEYWORDS = {
  produce: [
    "domates", "salatalık", "biber", "soğan", "patates", "sarımsak", "havuç", "marul",
    "maydanoz", "roka", "ıspanak", "kabak", "patlıcan", "limon", "elma", "muz", "portakal",
    "mandalina", "çilek", "üzüm", "armut", "karpuz", "kavun", "kiraz", "şeftali", "avokado",
    "brokoli", "karnabahar", "mantar", "yeşillik", "meyve", "sebze", "dereotu", "nane",
    "tomato", "cucumber", "pepper", "onion", "potato", "garlic", "carrot", "lettuce",
    "apple", "banana", "orange", "strawberry", "grape", "lemon", "avocado", "broccoli",
    "spinach", "mushroom", "fruit", "vegetable", "salad",
    "pomodoro", "pomodori", "cetriolo", "peperone", "cipolla", "patate", "aglio", "carota", "carote",
    "insalata", "lattuga", "rucola", "spinaci", "zucchine", "melanzane", "limone", "limoni",
    "mela", "mele", "banane", "arancia", "arance", "fragole", "uva", "pera", "pere", "pesca",
    "pesche", "funghi", "basilico", "prezzemolo", "frutta", "verdura",
    "tomate", "gurke", "zwiebel", "kartoffel", "apfel", "banane", "obst", "gemüse",
    "pomme", "citron", "oignon", "carotte", "légume",
    "manzana", "plátano", "cebolla", "patata", "verdura", "fruta",
    "トマト", "バナナ", "りんご", "リンゴ", "きゅうり", "玉ねぎ", "じゃがいも", "野菜", "果物", "いちご",
  ],
  dairy: [
    "süt", "yoğurt", "peynir", "kaşar", "lor", "labne", "tereyağ", "tereyağı", "yumurta",
    "kaymak", "krema", "kefir", "ayran", "zeytin", "bal", "reçel", "tahin", "pekmez",
    "milk", "yogurt", "cheese", "butter", "egg", "cream", "olive", "honey", "jam",
    "latte", "formaggio", "mozzarella", "parmigiano", "ricotta", "pecorino", "burro",
    "uova", "uovo", "panna", "miele", "marmellata", "olive",
    "milch", "joghurt", "käse", "eier", "honig",
    "lait", "yaourt", "fromage", "beurre", "oeuf", "œuf",
    "leche", "queso", "mantequilla", "huevo",
    "牛乳", "ヨーグルト", "チーズ", "バター", "卵", "たまご",
  ],
  bakery: [
    "ekmek", "simit", "poğaça", "börek", "lavaş", "yufka", "tost ekmeği", "baget",
    "kurabiye", "kek", "kruvasan", "çörek", "galeta",
    "bread", "bagel", "croissant", "cake", "cookie", "bun", "tortilla", "pastry",
    "pane", "focaccia", "cornetto", "brioche", "torta", "biscotti", "grissini", "crackers",
    "brot", "brötchen", "kuchen", "keks",
    "pain", "baguette", "gâteau",
    "pan", "galleta", "pastel",
    "パン", "食パン", "ケーキ", "クッキー",
  ],
  meat: [
    "et", "kıyma", "kuşbaşı", "tavuk", "hindi", "balık", "somon", "hamsi", "ton balığı",
    "sucuk", "sosis", "salam", "pastırma", "köfte", "biftek", "bonfile",
    "meat", "beef", "chicken", "turkey", "fish", "salmon", "tuna", "sausage", "steak", "mince",
    "carne", "manzo", "pollo", "tacchino", "pesce", "salmone", "tonno", "prosciutto", "salame", "salsiccia", "bistecca",
    "fleisch", "hähnchen", "fisch", "wurst",
    "viande", "poulet", "poisson", "saumon",
    "carne", "pollo", "pescado", "atún",
    "肉", "鶏肉", "牛肉", "豚肉", "魚", "サーモン", "ハム",
  ],
  pantry: [
    "makarna", "pirinç", "bulgur", "mercimek", "nohut", "fasulye", "un", "şeker", "tuz",
    "yağ", "zeytinyağı", "ayçiçek yağı", "salça", "sos", "ketçap", "mayonez", "baharat",
    "karabiber", "kimyon", "kekik", "yulaf", "mısır gevreği", "çikolata", "bisküvi", "cips",
    "kuruyemiş", "fındık", "badem", "ceviz", "konserve", "turşu", "sirke", "maya",
    "pasta", "rice", "lentil", "bean", "flour", "sugar", "salt", "oil", "olive oil",
    "sauce", "ketchup", "spice", "oats", "cereal", "chocolate", "snack", "nuts", "almond",
    "spaghetti", "penne", "fusilli", "rigatoni", "riso", "lenticchie", "fagioli", "ceci",
    "farina", "zucchero", "sale", "olio", "passata", "sugo", "pesto", "aceto", "cioccolato",
    "mandorle", "noci", "cereali", "avena",
    "nudeln", "reis", "mehl", "zucker", "salz", "öl", "schokolade",
    "pâtes", "riz", "farine", "sucre", "sel", "huile", "chocolat",
    "arroz", "harina", "azúcar", "aceite", "lentejas",
    "米", "パスタ", "砂糖", "塩", "醤油", "油", "チョコ", "お菓子", "小麦粉",
  ],
  drinks: [
    "su", "maden suyu", "soda", "çay", "kahve", "filtre kahve", "türk kahvesi", "meyve suyu",
    "kola", "gazoz", "limonata", "ice tea", "soğuk çay", "bitki çayı", "ıhlamur", "salep",
    "water", "tea", "coffee", "juice", "cola", "soda", "lemonade", "drink", "sparkling",
    "acqua", "tè", "caffè", "espresso", "succo", "birra", "vino", "tisana", "aranciata",
    "wasser", "tee", "kaffee", "saft",
    "eau", "thé", "café", "jus",
    "agua", "té", "zumo", "refresco",
    "水", "お茶", "コーヒー", "ジュース", "炭酸水", "紅茶",
  ],
  cleaning: [
    "deterjan", "çamaşır deterjanı", "bulaşık deterjanı", "bulaşık tableti", "yumuşatıcı",
    "çamaşır suyu", "yüzey temizleyici", "cam sil", "sünger", "bez", "çöp poşeti",
    "kağıt havlu", "tuvalet kağıdı", "peçete", "el sabunu", "sıvı sabun", "kireç çözücü",
    "yağ çözücü", "cif", "domestos", "fairy", "finish", "vileda", "paspas",
    "detergent", "laundry", "bleach", "dish soap", "sponge", "trash bag", "paper towel",
    "toilet paper", "napkin", "cleaner", "disinfectant", "fabric softener",
    "detersivo", "ammorbidente", "candeggina", "spugna", "carta igienica", "scottex",
    "tovaglioli", "sacchi spazzatura", "sgrassatore", "pulitore",
    "waschmittel", "spülmittel", "reiniger", "toilettenpapier", "müllbeutel", "schwamm",
    "lessive", "javel", "éponge", "papier toilette", "nettoyant",
    "detergente", "lejía", "esponja", "papel higiénico", "limpiador",
    "洗剤", "漂白剤", "スポンジ", "トイレットペーパー", "ゴミ袋", "柔軟剤",
  ],
  care: [
    "şampuan", "saç kremi", "duş jeli", "sabun", "diş macunu", "diş fırçası", "deodorant",
    "parfüm", "nemlendirici", "güneş kremi", "yüz yıkama", "pamuk", "kulak çubuğu",
    "tıraş köpüğü", "jilet", "ped", "ıslak mendil", "makyaj", "ruj", "rimel", "ojem",
    "kolonya", "krem", "serum", "bakım", "vitamin", "ağrı kesici", "yara bandı",
    "shampoo", "conditioner", "shower gel", "soap", "toothpaste", "toothbrush", "deodorant",
    "perfume", "lotion", "sunscreen", "cream", "razor", "cotton", "makeup", "vitamin", "serum",
    "balsamo", "bagnoschiuma", "sapone", "dentifricio", "spazzolino", "deodorante",
    "profumo", "crema", "crema solare", "fazzoletti", "cotone", "rasoio", "vitamine",
    "zahnpasta", "duschgel", "seife", "creme", "parfüm",
    "shampooing", "dentifrice", "savon", "crème", "déodorant",
    "champú", "pasta de dientes", "jabón", "crema", "desodorante",
    "シャンプー", "歯磨き粉", "歯ブラシ", "石鹸", "化粧水", "クリーム", "日焼け止め",
  ],
  home: [
    "havlu", "nevresim", "çarşaf", "yastık", "yorgan", "battaniye", "perde", "halı",
    "tabak", "bardak", "fincan", "tencere", "tava", "çatal", "kaşık", "bıçak", "saklama kabı",
    "ampul", "pil", "priz", "kablo", "askı", "sepet", "kutu", "mum", "saksı", "ütü",
    "towel", "pillow", "blanket", "sheet", "plate", "cup", "mug", "pan", "pot", "bulb",
    "battery", "hanger", "candle", "basket", "box", "container",
    "asciugamano", "cuscino", "coperta", "lenzuola", "piatti", "bicchieri", "tazza",
    "pentola", "padella", "lampadina", "batterie", "candela", "scatola", "cestino",
    "handtuch", "kissen", "decke", "teller", "tasse", "pfanne", "batterie", "kerze",
    "serviette", "oreiller", "assiette", "tasse", "poêle", "bougie", "pile",
    "toalla", "almohada", "plato", "taza", "sartén", "vela", "pila",
    "タオル", "枕", "皿", "カップ", "フライパン", "電池", "ハンガー", "キャンドル",
  ],
  books: [
    "kitap", "roman", "dergi", "çizgi roman", "defter", "ajanda", "kalem", "tükenmez kalem",
    "kurşun kalem", "silgi", "fosforlu kalem", "dosya", "klasör", "post-it", "yapışkan not",
    "makas", "bant", "zımba", "boya", "fırça", "tuval", "kırtasiye",
    "book", "novel", "magazine", "manga", "notebook", "planner", "pen", "pencil", "eraser",
    "highlighter", "folder", "sticky note", "scissors", "tape", "stationery",
    "libro", "romanzo", "rivista", "fumetto", "quaderno", "diario", "agenda", "penna",
    "matita", "gomma", "evidenziatore", "forbici", "nastro", "cartoleria",
    "buch", "heft", "stift", "bleistift", "schere", "ordner",
    "livre", "cahier", "stylo", "crayon", "ciseaux",
    "libro", "cuaderno", "bolígrafo", "lápiz", "tijeras",
    "本", "小説", "漫画", "ノート", "手帳", "ペン", "鉛筆", "文房具", "ハサミ",
  ],
};

// Ürün adındaki baş/son boşlukları, çift boşlukları ve Android klavyesinin çift boşlukla koyduğu sondaki noktayı temizler
function temizleUrunAdi(itemName) {
  return String(itemName || "")
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[.。,،]+$/g, "")
    .trim();
}

// 8 Dilde sık alınan temel market ürünleri (yazarken akıllı öneri için)
const COMMON_GROCERY_SUGGESTIONS = {
  tr: [
    "Süt", "Ekmek", "Yumurta", "Domates", "Salatalık", "Peynir", "Yoğurt",
    "Tereyağı", "Zeytin", "Muz", "Elma", "Patates", "Soğan", "Limon",
    "Tavuk", "Makarna", "Pirinç", "Zeytinyağı", "Kahve", "Çay", "Su",
    "Tuvalet kağıdı", "Kağıt havlu", "Deterjan", "Şampuan", "Diş macunu",
  ],
  en: [
    "Milk", "Bread", "Eggs", "Tomatoes", "Cucumbers", "Cheese", "Yogurt",
    "Butter", "Bananas", "Apples", "Potatoes", "Onions", "Lemons", "Avocado",
    "Chicken", "Pasta", "Rice", "Olive oil", "Coffee", "Water",
    "Toilet paper", "Paper towels", "Laundry detergent", "Shampoo", "Toothpaste",
  ],
  "en-GB": [
    "Milk", "Bread", "Eggs", "Tomatoes", "Cucumber", "Cheese", "Yoghurt",
    "Butter", "Bananas", "Apples", "Potatoes", "Onions", "Lemons", "Avocado",
    "Chicken", "Pasta", "Rice", "Olive oil", "Coffee", "Tea", "Water",
    "Toilet roll", "Kitchen roll", "Laundry detergent", "Shampoo", "Toothpaste",
  ],
  it: [
    "Latte", "Pane", "Uova", "Pomodori", "Mozzarella", "Parmigiano", "Yogurt",
    "Burro", "Banane", "Mele", "Patate", "Cipolle", "Limoni", "Insalata",
    "Pollo", "Pasta", "Riso", "Olio d'oliva", "Caffè", "Acqua",
    "Carta igienica", "Detersivo", "Shampoo", "Dentifricio",
  ],
  de: [
    "Milch", "Brot", "Eier", "Tomaten", "Gurke", "Käse", "Joghurt",
    "Butter", "Bananen", "Äpfel", "Kartoffeln", "Zwiebeln", "Zitronen",
    "Hähnchen", "Nudeln", "Reis", "Olivenöl", "Kaffee", "Wasser",
    "Toilettenpapier", "Waschmittel", "Shampoo", "Zahnpasta",
  ],
  fr: [
    "Lait", "Pain", "Œufs", "Tomates", "Concombre", "Fromage", "Yaourt",
    "Beurre", "Bananes", "Pommes", "Pommes de terre", "Oignons", "Citrons",
    "Poulet", "Pâtes", "Riz", "Huile d'olive", "Café", "Eau",
    "Papier toilette", "Lessive", "Shampooing", "Dentifrice",
  ],
  es: [
    "Leche", "Pan", "Huevos", "Tomates", "Pepino", "Queso", "Yogur",
    "Mantequilla", "Plátanos", "Manzanas", "Patatas", "Cebollas", "Limones",
    "Pollo", "Pasta", "Arroz", "Aceite de oliva", "Café", "Agua",
    "Papel higiénico", "Detergente", "Champú", "Pasta de dientes",
  ],
  ja: [
    "牛乳", "食パン", "卵", "トマト", "きゅうり", "チーズ", "ヨーグルト",
    "バター", "バナナ", "りんご", "じゃがいも", "玉ねぎ", "鶏肉",
    "パスタ", "米", "オリーブオイル", "コーヒー", "お茶", "水",
    "トイレットペーパー", "洗剤", "シャンプー", "歯磨き粉",
  ],
};

// Verilen normalleştirilmiş metin üzerinde kategori eşleşmesi arar
function _kategoriEslesmesiBul(normalized) {
  if (!normalized) return null;

  // Tam kelime eşleşmesine önce bak (ör. "su" kelimesi "sucuk" ile karışmasın!)
  const words = normalized.split(/[\s,./\-()]+/).filter(Boolean);

  for (const [catId, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    for (const kw of keywords) {
      if (kw.includes(" ")) {
        if (normalized.includes(kw)) return catId;
      } else if (words.includes(kw)) {
        return catId;
      }
    }
  }

  // Kısa olmayan (4+ harf) anahtar kelimeler için parça eşleşmesi (ör. "domatesli", "şampuanı")
  for (const [catId, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    for (const kw of keywords) {
      if (kw.length >= 4 && normalized.includes(kw)) {
        return catId;
      }
    }
  }

  return null;
}

// Ürün adından en uygun kategoriyi tahmin eder (çok dilli, saf fonksiyon — M-07)
function detectShoppingCategory(itemName, locale = "") {
  const temiz = temizleUrunAdi(itemName);
  if (!temiz) return "other";

  const adaylar = [];
  const ekle = (val) => {
    if (val && !adaylar.includes(val)) adaylar.push(val);
  };

  // Aktif dil Türkçe ise önce Türkçe küçük harf (I → ı, İ → i), değilse önce standart küçük harf (ICE TEA, INSALATA)
  if (typeof locale === "string" && locale.toLowerCase().startsWith("tr")) {
    ekle(temiz.toLocaleLowerCase("tr-TR"));
    ekle(temiz.toLowerCase());
  } else {
    if (locale) {
      try {
        ekle(temiz.toLocaleLowerCase(locale));
      } catch (_) {}
    }
    ekle(temiz.toLowerCase());
    ekle(temiz.toLocaleLowerCase("tr-TR"));
  }

  for (const aday of adaylar) {
    const bulunan = _kategoriEslesmesiBul(aday);
    if (bulunan) return bulunan;
  }

  return "other";
}

function getCategoryMeta(catId) {
  return SHOPPING_CATEGORIES.find((c) => c.id === catId) || SHOPPING_CATEGORIES[SHOPPING_CATEGORIES.length - 1];
}
