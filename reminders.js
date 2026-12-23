// NokoNotes — Takvim Hatırlatma, Tekrarlama ve Yerel Telefon Bildirimi Motoru (SOLID / OCP)
// Android ve iOS (Capacitor LocalNotifications) üzerinde uygulama kapalıyken bile
// yerel cihaz bildirimlerini yönetir; web/Safari'de sayfa içi güvenli yedekle çalışır.

const REMINDER_CHANNEL_ID = "nokonotes_reminders";
const MAX_NATIVE_SCHEDULED = 50; // iOS 64 bekleyen bildirim sınırına tam uyum
const REMINDER_LEAD_OPTIONS = [null, 0, 15, 60, 1440];
const REPEAT_OPTIONS = ["none", "daily", "weekly", "monthly"];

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

function tekrarTarihleriniUret(baslangicISO, tekrar) {
  if (!baslangicISO) return [];
  if (tekrar === "daily") {
    const out = [];
    for (let i = 0; i < 30; i++) out.push(tariheGunEkle(baslangicISO, i));
    return out;
  }
  if (tekrar === "weekly") {
    const out = [];
    for (let i = 0; i < 26; i++) out.push(tariheGunEkle(baslangicISO, i * 7));
    return out;
  }
  if (tekrar === "monthly") {
    const out = [];
    for (let i = 0; i < 12; i++) out.push(tariheAyEkle(baslangicISO, i));
    return out;
  }
  return [baslangicISO];
}

function hatirlatmaZamaniHesapla(gorev) {
  if (!gorev || !gorev.date || !gorev.time) return null;
  if (gorev.remindBefore === null || gorev.remindBefore === undefined || gorev.remindBefore === "") {
    return null;
  }
  const p = _isoParcala(gorev.date);
  const [hh, mm] = String(gorev.time).split(":").map(Number);
  if (!p || Number.isNaN(hh) || Number.isNaN(mm)) return null;
  const etkinlikZamani = new Date(p.y, p.m - 1, p.d, hh, mm, 0, 0);
  const onceDk = Number(gorev.remindBefore) || 0;
  return new Date(etkinlikZamani.getTime() - onceDk * 60000);
}

function takvimKaydiOlustur(todos, { text, date, time = "", remindBefore = null, repeat = "none", idGen }) {
  const temizTekrar = REPEAT_OPTIONS.includes(repeat) ? repeat : "none";
  const tarihler = tekrarTarihleriniUret(date, temizTekrar);
  const seriId = temizTekrar !== "none" ? idGen("ser") : "";
  const olusanlar = tarihler.map((tarihISO, idx) => {
    const kayit = {
      id: `${idGen("t")}-${idx}`,
      text,
      date: tarihISO,
      done: false,
    };
    if (time) kayit.time = time;
    if (time && remindBefore !== null && remindBefore !== undefined && remindBefore !== "") {
      kayit.remindBefore = Number(remindBefore);
    }
    if (temizTekrar !== "none") {
      kayit.repeat = temizTekrar;
      kayit.seriesId = seriId;
    }
    return kayit;
  });

  // Tarih sırasına göre en yakın kayıtlar üstte görünsün diye ters sırada ekle
  for (let i = olusanlar.length - 1; i >= 0; i--) {
    todos.unshift(olusanlar[i]);
  }
  return olusanlar;
}

function takvimKaydiGuncelle(todos, hedefId, { text, date, time = "", remindBefore = null, repeat = "none", idGen }, kapsam = "single") {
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
      idGen,
    });
    return kalanlar;
  }

  hedef.text = text;
  hedef.date = date;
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

async function takvimBildirimleriniSenkronizeEt(todos, lang = "tr") {
  const simdi = Date.now();
  const adaylar = [];

  (todos || []).forEach((g) => {
    if (!g || g.done || !g.date || !g.time) return;
    if (g.remindBefore === null || g.remindBefore === undefined) return;
    const at = hatirlatmaZamaniHesapla(g);
    if (!at || at.getTime() <= simdi + 1500) return;
    adaylar.push({ gorev: g, at });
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

      const bildirimler = planlanacak.map(({ gorev, at }) => ({
        id: bildirimIdUret(gorev.id),
        title: typeof t === "function" ? t(lang, "reminders.notifTitle") : "NokoNotes",
        body: `${gorev.time} · ${gorev.text}`,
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
  planlanacak.forEach(({ gorev, at }) => {
    const fark = at.getTime() - Date.now();
    if (fark <= 0 || fark > yirmiDortSaat) return;
    const timerId = setTimeout(() => {
      const baslik = typeof t === "function" ? t(lang, "reminders.notifTitle") : "NokoNotes";
      const icerik = `${gorev.time} · ${gorev.text}`;
      if (typeof window.Notification === "function" && Notification.permission === "granted") {
        try {
          new Notification(baslik, { body: icerik });
          return;
        } catch (_) {}
      }
      if (typeof pastelAlert === "function") {
        pastelAlert({ title: `🔔 ${baslik}`, message: icerik });
      }
    }, fark);
    webBildirimZamanlayicilar.push(timerId);
  });
}
