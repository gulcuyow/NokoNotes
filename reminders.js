// NokoNotes — Takvim Hatırlatma, Tekrarlama ve Yerel Telefon Bildirimi Motoru (SOLID / OCP)
// Android ve iOS (Capacitor LocalNotifications) üzerinde uygulama kapalıyken bile
// yerel cihaz bildirimlerini yönetir; web/Safari'de sayfa içi güvenli yedekle çalışır.

const REMINDER_CHANNEL_ID = "nokonotes_reminders";
const REMINDER_SMALL_ICON = "ic_stat_nokonotes";
const REMINDER_ICON_COLOR = "#47624f";
const MAX_NATIVE_SCHEDULED = 50; // iOS 64 bekleyen bildirim sınırına tam uyum
const REMINDER_LEAD_OPTIONS = [null, 0, 15, 60, 1440];
const REPEAT_OPTIONS = ["none", "daily", "weekly", "monthly", "yearly"];

// Uzun soluklu ama telefonu yormayan tekrar ufukları (B-05: günlük 90 gün, son günde yenileme rozeti)
const REPEAT_HORIZONS = {
  daily: 90,    // 3 ay (90 gün)
  weekly: 52,   // 1 yıl (52 hafta)
  monthly: 24,  // 2 yıl (24 ay)
  yearly: 5,    // 5 yıl (doğum günü, yıl dönümü vb.)
};

let webBildirimZamanlayicilar = [];

function bildirimIdUret(str) {
  let hash = 2166136261;
  const metin = String(str || "noko");
  for (let i = 0; i < metin.length; i++) {
    hash ^= metin.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return 10000 + ((hash >>> 0) % 2100000000);
}

function _isoParcala(iso) {
  const [y, m, d] = String(iso || "").split("-").map(Number);
  if (!y || !m || !d) return null;
  return { y, m, d };
}

function _isoOlustur(y, m, d) {
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function tariheGunEkle(iso, gunSayisi) {
  const p = _isoParcala(iso);
  if (!p) return iso;
  const dt = new Date(p.y, p.m - 1, p.d + gunSayisi);
  return _isoOlustur(dt.getFullYear(), dt.getMonth() + 1, dt.getDate());
}

function tariheAyEkle(iso, aySayisi) {
  const p = _isoParcala(iso);
  if (!p) return iso;
  const hedefAyIlk = new Date(p.y, p.m - 1 + aySayisi, 1);
  const sonGun = new Date(hedefAyIlk.getFullYear(), hedefAyIlk.getMonth() + 1, 0).getDate();
  const gun = Math.min(p.d, sonGun);
  return _isoOlustur(hedefAyIlk.getFullYear(), hedefAyIlk.getMonth() + 1, gun);
}

function tariheYilEkle(iso, yilSayisi) {
  return tariheAyEkle(iso, yilSayisi * 12);
}

function tekrarTarihleriniUret(baslangicISO, tekrar) {
  if (!baslangicISO) return [];
  if (tekrar === "daily") {
    const out = [];
    for (let i = 0; i < REPEAT_HORIZONS.daily; i++) out.push(tariheGunEkle(baslangicISO, i));
    return out;
  }
  if (tekrar === "weekly") {
    const out = [];
    for (let i = 0; i < REPEAT_HORIZONS.weekly; i++) out.push(tariheGunEkle(baslangicISO, i * 7));
    return out;
  }
  if (tekrar === "monthly") {
    const out = [];
    for (let i = 0; i < REPEAT_HORIZONS.monthly; i++) out.push(tariheAyEkle(baslangicISO, i));
    return out;
  }
  if (tekrar === "yearly") {
    const out = [];
    for (let i = 0; i < REPEAT_HORIZONS.yearly; i++) out.push(tariheYilEkle(baslangicISO, i));
    return out;
  }
  return [baslangicISO];
}

function etkinlikZamaniHesapla(gorev) {
  if (!gorev || !gorev.date || !gorev.time) return null;
  const p = _isoParcala(gorev.date);
  const [hh, mm] = String(gorev.time).split(":").map(Number);
  if (!p || Number.isNaN(hh) || Number.isNaN(mm)) return null;
  return new Date(p.y, p.m - 1, p.d, hh, mm, 0, 0);
}

function hatirlatmaZamaniHesapla(gorev) {
  if (!gorev || !gorev.date || !gorev.time) return null;
  if (gorev.remindBefore === null || gorev.remindBefore === undefined || gorev.remindBefore === "") {
    return null;
  }
  const etkinlikZamani = etkinlikZamaniHesapla(gorev);
  if (!etkinlikZamani) return null;
  const onceDk = Number(gorev.remindBefore) || 0;
  return new Date(etkinlikZamani.getTime() - onceDk * 60000);
}

// Önceden uyarı (15 dk / 1 saat / 1 gün) seçildiğinde:
// 1) Önceden hatırlatma + 2) Tam saatinde asıl bildirim olarak çift bildirim üretir!
function gorevBildirimAdaylariUret(gorev, lang = "tr") {
  if (!gorev || gorev.done || !gorev.date || !gorev.time) return [];
  if (gorev.remindBefore === null || gorev.remindBefore === undefined || gorev.remindBefore === "") {
    return [];
  }
  const etkinlikZamani = etkinlikZamaniHesapla(gorev);
  if (!etkinlikZamani) return [];

  const onceDk = Number(gorev.remindBefore) || 0;
  const liste = [];
  const anaMetin = `${gorev.time} · ${gorev.text}`;

  if (onceDk > 0) {
    const erkenAt = new Date(etkinlikZamani.getTime() - onceDk * 60000);
    const erkenEtiket =
      typeof hatirlatmaEtiketiGetir === "function"
        ? hatirlatmaEtiketiGetir(lang, onceDk)
        : `${onceDk}m`;
    liste.push({
      key: `${gorev.id}::early`,
      gorev,
      at: erkenAt,
      body: erkenEtiket ? `${erkenEtiket} · ${anaMetin}` : anaMetin,
    });
  }

  liste.push({
    key: `${gorev.id}::exact`,
    gorev,
    at: etkinlikZamani,
    body: anaMetin,
  });

  return liste;
}

function takvimKaydiOlustur(todos, { text, date, time = "", remindBefore = null, repeat = "none", color = "", idGen }) {
  const temizTekrar = REPEAT_OPTIONS.includes(repeat) ? repeat : "none";
  const tarihler = tekrarTarihleriniUret(date, temizTekrar);
  const seriId = temizTekrar !== "none" ? idGen("ser") : "";
  const sonIndex = tarihler.length - 1;
  const olusanlar = tarihler.map((tarihISO, idx) => {
    const kayit = {
      id: `${idGen("t")}-${idx}`,
      text,
      date: tarihISO,
      done: false,
    };
    if (color) kayit.color = color;
    if (time) kayit.time = time;
    if (time && remindBefore !== null && remindBefore !== undefined && remindBefore !== "") {
      kayit.remindBefore = Number(remindBefore);
    }
    if (temizTekrar !== "none") {
      kayit.repeat = temizTekrar;
      kayit.seriesId = seriId;
      if (idx === sonIndex && tarihler.length > 1) {
        kayit.isLastInSeries = true;
      }
    }
    return kayit;
  });

  // Tarih sırasına göre en yakın kayıtlar üstte görünsün diye ters sırada ekle
  for (let i = olusanlar.length - 1; i >= 0; i--) {
    todos.unshift(olusanlar[i]);
  }
  return olusanlar;
}

function takvimKaydiGuncelle(todos, hedefId, { text, date, time = "", remindBefore = null, repeat = "none", color = "", idGen }, kapsam = "single") {
  const hedef = todos.find((g) => g.id === hedefId);
  if (!hedef) return todos;

  const temizTekrar = REPEAT_OPTIONS.includes(repeat) ? repeat : "none";
  const temizOnce = time && remindBefore !== null && remindBefore !== undefined && remindBefore !== ""
    ? Number(remindBefore)
    : null;

  if (kapsam === "future" && hedef.seriesId) {
    const eskiTarih = hedef.date;
    const seriId = hedef.seriesId;
    const kalanlar = todos.filter(
      (g) => !(g.seriesId === seriId && g.date && g.date >= eskiTarih)
    );
    takvimKaydiOlustur(kalanlar, {
      text,
      date,
      time,
      remindBefore: temizOnce,
      repeat: temizTekrar,
      color,
      idGen,
    });
    return kalanlar;
  }

  // Tek kayıt güncellemesi (eğer tekil kayıttan yeni tekrar başlatıldıysa seriye çevir)
  if (!hedef.seriesId && temizTekrar !== "none") {
    const kalanlar = todos.filter((g) => g.id !== hedefId);
    takvimKaydiOlustur(kalanlar, {
      text,
      date,
      time,
      remindBefore: temizOnce,
      repeat: temizTekrar,
      color,
      idGen,
    });
    return kalanlar;
  }

  hedef.text = text;
  hedef.date = date;
  if (color) hedef.color = color;
  else delete hedef.color;

  if (time) hedef.time = time;
  else delete hedef.time;

  if (temizOnce !== null) hedef.remindBefore = temizOnce;
  else delete hedef.remindBefore;

  return todos;
}

function takvimKaydiSil(todos, hedefId, kapsam = "single") {
  const hedef = todos.find((g) => g.id === hedefId);
  if (!hedef) return todos;

  if (kapsam === "all" && hedef.seriesId) {
    return todos.filter((g) => g.seriesId !== hedef.seriesId);
  }
  if (kapsam === "month" && hedef.seriesId && hedef.date) {
    const ayPrefix = hedef.date.slice(0, 7);
    return todos.filter(
      (g) => !(g.seriesId === hedef.seriesId && g.date && g.date.slice(0, 7) === ayPrefix)
    );
  }
  return todos.filter((g) => g.id !== hedefId);
}

function yerelBildirimEklentisi() {
  const cap = window.Capacitor;
  if (cap?.isNativePlatform?.() && cap.Plugins?.LocalNotifications) {
    return cap.Plugins.LocalNotifications;
  }
  return null;
}

async function bildirimKanaliniHazirla(plugin, lang) {
  if (!plugin || typeof plugin.createChannel !== "function") return;
  try {
    await plugin.createChannel({
      id: REMINDER_CHANNEL_ID,
      name: typeof t === "function" ? t(lang, "reminders.channelName") : "NokoNotes Reminders",
      description: typeof t === "function" ? t(lang, "reminders.channelDesc") : "Calendar reminders",
      importance: 4,
      visibility: 1,
      vibration: true,
      lights: true,
    });
  } catch (_) {}
}

async function bildirimIzniIste(lang = "tr") {
  const plugin = yerelBildirimEklentisi();
  if (plugin) {
    try {
      await bildirimKanaliniHazirla(plugin, lang);
      const mevcut = await plugin.checkPermissions();
      if (mevcut?.display === "granted") return true;
      const sonuc = await plugin.requestPermissions();
      return sonuc?.display === "granted";
    } catch (_) {
      return false;
    }
  }

  if (typeof window.Notification === "function") {
    if (Notification.permission === "granted") return true;
    if (Notification.permission === "default") {
      try {
        const res = await Notification.requestPermission();
        return res === "granted";
      } catch (_) {
        return false;
      }
    }
  }
  return false;
}

function _webZamanlayicilariTemizle() {
  webBildirimZamanlayicilar.forEach((id) => clearTimeout(id));
  webBildirimZamanlayicilar = [];
}

// Aktif bildirim adaylarından hafif imza üretir; ilgisiz tıklamalarda gereksiz native IPC'yi önler (A-02)
function bildirimImzasiUret(todos, lang = "tr") {
  const parcalar = [];
  (todos || []).forEach((g) => {
    if (!g || g.done || !g.date || !g.time) return;
    if (g.remindBefore === null || g.remindBefore === undefined || g.remindBefore === "") return;
    parcalar.push(`${g.id}|${g.date}|${g.time}|${g.remindBefore}|${g.text || ""}`);
  });
  parcalar.sort();
  return `${lang}::${parcalar.join(";;")}`;
}

async function takvimBildirimleriniSenkronizeEt(todos, lang = "tr") {
  const simdi = Date.now();
  const adaylar = [];

  (todos || []).forEach((g) => {
    const ciftler = gorevBildirimAdaylariUret(g, lang);
    ciftler.forEach((item) => {
      if (item.at && item.at.getTime() > simdi + 1500) {
        adaylar.push(item);
      }
    });
  });

  adaylar.sort((a, b) => a.at.getTime() - b.at.getTime());
  const planlanacak = adaylar.slice(0, MAX_NATIVE_SCHEDULED);

  const plugin = yerelBildirimEklentisi();
  if (plugin) {
    try {
      const izin = await plugin.checkPermissions();
      if (izin?.display !== "granted") return;
      await bildirimKanaliniHazirla(plugin, lang);

      const bekleyen = await plugin.getPending();
      if (bekleyen?.notifications?.length > 0) {
        await plugin.cancel({
          notifications: bekleyen.notifications.map((n) => ({ id: n.id })),
        });
      }

      if (planlanacak.length === 0) return;

      const bildirimler = planlanacak.map(({ key, at, body }) => ({
        id: bildirimIdUret(key),
        title: typeof t === "function" ? t(lang, "reminders.notifTitle") : "NokoNotes",
        body,
        smallIcon: REMINDER_SMALL_ICON,
        iconColor: REMINDER_ICON_COLOR,
        schedule: {
          at,
          allowWhileIdle: true,
        },
        channelId: REMINDER_CHANNEL_ID,
      }));

      await plugin.schedule({ notifications: bildirimler });
    } catch (err) {
      console.warn("Yerel bildirim planlama uyarısı:", err);
    }
    return;
  }

  // Web / masaüstü tarayıcı açıkken 24 saat içindeki hatırlatmalar için hafif yedek
  _webZamanlayicilariTemizle();
  const yirmiDortSaat = 24 * 60 * 60 * 1000;
  planlanacak.forEach(({ at, body }) => {
    const fark = at.getTime() - Date.now();
    if (fark <= 0 || fark > yirmiDortSaat) return;
    const timerId = setTimeout(() => {
      const baslik = typeof t === "function" ? t(lang, "reminders.notifTitle") : "NokoNotes";
      if (typeof window.Notification === "function" && Notification.permission === "granted") {
        try {
          new Notification(baslik, { body });
          return;
        } catch (_) {}
      }
      if (typeof pastelAlert === "function") {
        pastelAlert({ title: `🔔 ${baslik}`, message: body });
      }
    }, fark);
    webBildirimZamanlayicilar.push(timerId);
  });
}
