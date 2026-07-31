import type {
  Activity,
  Company,
  CompanyStatus,
  Note,
  PlannedVisit,
  Snapshot,
  TaskItem,
  VisitPurpose,
  VisitReport,
} from "@/lib/types";
import { addDays, toDateKey } from "@/lib/utils";

/* ------------------------------------------------------------------
   Demo dataset.
   Shapes are deterministic (seeded PRNG) but every date is anchored to
   "today", so the dashboard is never stale no matter when it's opened.
   ------------------------------------------------------------------ */

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20260731);
const pick = <T,>(arr: readonly T[]) => arr[Math.floor(rand() * arr.length)];
const between = (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min;

type Row = {
  name: string;
  sector: string;
  employees: number;
  contact: string;
  district: string;
  provider: string;
  status: CompanyStatus;
  value: number | null;
};

const ROWS: Row[] = [
  { name: "Anadolu Metal Sanayi", sector: "Üretim", employees: 145, contact: "Kemal Aydın", district: "Ostim", provider: "Kendi personeli", status: "customer", value: 24000 },
  { name: "Ege Lojistik A.Ş.", sector: "Lojistik", employees: 78, contact: "Nurten Şahin", district: "İvedik", provider: "Bilinmiyor", status: "customer", value: 16500 },
  { name: "Doruk Yapı İnşaat", sector: "İnşaat", employees: 52, contact: "Serkan Öztürk", district: "Çankaya", provider: "Yok", status: "customer", value: 12000 },
  { name: "Nova Diş Polikliniği", sector: "Sağlık", employees: 24, contact: "Dr. Elif Kaya", district: "Kızılay", provider: "Freelancer", status: "customer", value: 7500 },
  { name: "Başkent Gıda Toptan", sector: "Gıda", employees: 96, contact: "Hakan Demirel", district: "Sincan", provider: "Rakip MSP", status: "customer", value: 18000 },

  { name: "Arge Yazılım Teknoloji", sector: "Yazılım", employees: 34, contact: "Burcu Yıldız", district: "Bilkent", provider: "Kendi personeli", status: "proposal", value: 14000 },
  { name: "Kartal Otomotiv Servis", sector: "Otomotiv", employees: 41, contact: "Murat Çelik", district: "Ostim", provider: "Yok", status: "proposal", value: 9500 },
  { name: "Selen Tekstil", sector: "Tekstil", employees: 210, contact: "Ayşe Korkmaz", district: "Ostim", provider: "Rakip MSP", status: "proposal", value: 32000 },
  { name: "Meridyen Hukuk Bürosu", sector: "Hukuk", employees: 18, contact: "Av. Cem Aksoy", district: "Çankaya", provider: "Freelancer", status: "proposal", value: 6800 },

  { name: "Vira Enerji Sistemleri", sector: "Enerji", employees: 63, contact: "Onur Tan", district: "Eryaman", provider: "Bilinmiyor", status: "interested", value: 15000 },
  { name: "Pamir Turizm & Otel", sector: "Otelcilik", employees: 88, contact: "Deniz Arslan", district: "Ulus", provider: "Kendi personeli", status: "interested", value: 21000 },
  { name: "Akın Mali Müşavirlik", sector: "Muhasebe", employees: 22, contact: "Gülay Akın", district: "Kızılay", provider: "Yok", status: "interested", value: 5400 },
  { name: "Zirve Koleji", sector: "Eğitim", employees: 130, contact: "Fatih Uzun", district: "Etimesgut", provider: "Rakip MSP", status: "interested", value: 26000 },
  { name: "Beta Medikal Cihazlar", sector: "Sağlık", employees: 45, contact: "Sinem Doğan", district: "Balgat", provider: "Freelancer", status: "interested", value: 11000 },
  { name: "Öz Sarı Nakliyat", sector: "Lojistik", employees: 37, contact: "İsmail Sarı", district: "Sincan", provider: "Yok", status: "interested", value: 8200 },

  { name: "Işık Elektrik Malzeme", sector: "Perakende", employees: 29, contact: "Tolga Işık", district: "Ostim", provider: "Bilinmiyor", status: "contacted", value: 6000 },
  { name: "Marmara Plastik", sector: "Üretim", employees: 112, contact: "Recep Kılıç", district: "İvedik", provider: "Kendi personeli", status: "contacted", value: 19000 },
  { name: "Nar Reklam Ajansı", sector: "Diğer", employees: 16, contact: "Melis Ergün", district: "Çankaya", provider: "Yok", status: "contacted", value: 4200 },
  { name: "Kule Gayrimenkul", sector: "İnşaat", employees: 27, contact: "Bora Tekin", district: "Oran", provider: "Freelancer", status: "contacted", value: 5600 },
  { name: "Vadi Market Zinciri", sector: "Perakende", employees: 240, contact: "Hüseyin Ak", district: "Mamak", provider: "Rakip MSP", status: "contacted", value: 38000 },
  { name: "Ceyhun Makina", sector: "Üretim", employees: 58, contact: "Ceyhun Bal", district: "Ostim", provider: "Bilinmiyor", status: "contacted", value: 9800 },

  { name: "Yıldırım Kargo", sector: "Lojistik", employees: 64, contact: "Emre Yıldırım", district: "Etimesgut", provider: "Bilinmiyor", status: "lead", value: null },
  { name: "Palet Mobilya", sector: "Üretim", employees: 33, contact: "Seda Güneş", district: "Siteler", provider: "Bilinmiyor", status: "lead", value: null },
  { name: "Ada Veteriner Kliniği", sector: "Sağlık", employees: 11, contact: "Dr. Can Ada", district: "Batıkent", provider: "Yok", status: "lead", value: null },
  { name: "Kervan Un Fabrikası", sector: "Gıda", employees: 74, contact: "Yusuf Kervan", district: "Polatlı", provider: "Kendi personeli", status: "lead", value: null },
  { name: "Ufuk Cam Sanayi", sector: "Üretim", employees: 91, contact: "Levent Ufuk", district: "Sincan", provider: "Bilinmiyor", status: "lead", value: null },
  { name: "Panorama Mimarlık", sector: "İnşaat", employees: 14, contact: "Zeynep Bulut", district: "Çayyolu", provider: "Yok", status: "lead", value: null },
  { name: "Trend Ayakkabı", sector: "Perakende", employees: 26, contact: "Okan Şen", district: "Kızılay", provider: "Bilinmiyor", status: "lead", value: null },

  { name: "Global Kimya", sector: "Üretim", employees: 155, contact: "Ahmet Duran", district: "Ostim", provider: "Rakip MSP", status: "lost", value: null },
  { name: "Sıla Yayıncılık", sector: "Eğitim", employees: 19, contact: "Pınar Sıla", district: "Bahçelievler", provider: "Kendi personeli", status: "lost", value: null },
];

const SUMMARIES = [
  "Sunucu odasını ve mevcut ağ altyapısını yerinde inceledik. Beklediğimden daha eski bir kurulum var.",
  "Yönetimle 40 dakikalık bir toplantı yaptık. Bütçe onayı için yönetim kuruluna sunum istiyorlar.",
  "Karar vericiyle ilk kez yüz yüze görüştüm. İlgi seviyesi yüksek, teknik ekipleri yok.",
  "Teklifi kalem kalem gözden geçirdik. Fiyattan çok SLA süreleri konuşuldu.",
  "Kısa bir hatır ziyareti oldu ama iki yeni ihtiyaç ortaya çıktı.",
  "Yedekleme durumunu sorguladım. Hiçbir düzenli yedek alınmadığını öğrendim.",
];

const PROBLEMS = [
  "Yedekleme yok, tüm veri tek bir NAS üzerinde ve RAID bile kurulu değil.",
  "Windows Server 2012 hâlâ üretimde, destek süresi çoktan bitmiş.",
  "Ofiste tek bir modem var, misafir ağı ile şirket ağı ayrılmamış.",
  "Antivirüs lisansları 8 ay önce dolmuş, kimse fark etmemiş.",
  "IT işlerini muhasebe müdürü yürütüyor, kendi işine vakit kalmıyor.",
  "Kamera kayıtları 3 gün sonra siliniyor, yasal saklama süresini karşılamıyor.",
];

const OPPORTUNITIES = [
  "Yönetilen yedekleme + felaket kurtarma paketi doğrudan satılabilir.",
  "30 kullanıcılık Microsoft 365 geçişi ve sonrasında aylık yönetim sözleşmesi.",
  "Ağ yenileme projesi (switch + access point) tek seferlik ciro, ardından bakım.",
  "İkinci şubeleri açılıyor, tüm kurulum bize verilebilir.",
  "Uç nokta güvenliği için aylık kullanıcı başı model önerilebilir.",
  "Sunucu sanallaştırma + donanım yenileme, 6 aylık vadeli.",
];

const NEXT_ACTIONS = [
  "Yedekleme çözümü için 2 seçenekli fiyat teklifi hazırla ve Cuma'ya kadar gönder.",
  "Yönetim kuruluna sunulacak tek sayfalık özet doküman hazırla.",
  "Mevcut sunucunun envanterini çıkarmak için teknik bir keşif günü ayarla.",
  "Referans müşteri listesi ve 2 vaka çalışması ilet.",
  "Sözleşme taslağını hukuk birimlerine gönder.",
  "İki hafta sonra hatır telefonu at, karar sürecini sor.",
];

const TASK_TITLES = [
  "Teklif dokümanını hazırla",
  "Referans listesini mail at",
  "Sunucu envanteri için keşif randevusu al",
  "Sözleşme taslağını gözden geçir",
  "Fiyat revizyonu yap ve ilet",
  "Karar vericiyi ara",
  "Demo ortamı hazırla",
  "Yedekleme raporunu paylaş",
  "Fatura kesimi için muhasebeye bilgi ver",
  "LinkedIn üzerinden ikinci kişiye ulaş",
];

const PURPOSES: VisitPurpose[] = ["first", "discovery", "demo", "proposal", "negotiation", "followup"];

const slugify = (s: string) =>
  s
    .toLocaleLowerCase("tr-TR")
    .replaceAll("ı", "i").replaceAll("ğ", "g").replaceAll("ü", "u")
    .replaceAll("ş", "s").replaceAll("ö", "o").replaceAll("ç", "c")
    .replace(/[^a-z0-9]+/g, "");

export function buildSeed(): Snapshot {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const iso = (d: Date) => d.toISOString();

  const companies: Company[] = [];
  const visits: VisitReport[] = [];
  const plans: PlannedVisit[] = [];
  const tasks: TaskItem[] = [];
  const notes: Note[] = [];
  const activities: Activity[] = [];

  const act = (a: Omit<Activity, "id">) => {
    activities.push({ id: `act_${activities.length + 1}`, ...a });
  };

  ROWS.forEach((row, i) => {
    const id = `cmp_${String(i + 1).padStart(3, "0")}`;
    const slug = slugify(row.name);
    const createdAt = addDays(today, -between(40, 200));

    const company: Company = {
      id,
      name: row.name,
      sector: row.sector,
      employees: row.employees,
      contactPerson: row.contact,
      phone: `+90 5${between(30, 55)} ${between(100, 999)} ${between(10, 99)} ${between(10, 99)}`,
      email: `${slugify(row.contact.split(" ").at(-1) ?? "info")}@${slug}.com.tr`,
      address: `${row.district}, Ankara`,
      mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${row.name} ${row.district} Ankara`)}`,
      website: `https://www.${slug}.com.tr`,
      currentProvider: row.provider,
      status: row.status,
      nextVisitAt: null,
      notes: "",
      tags: [],
      dealValue: row.value,
      createdAt: iso(createdAt),
      updatedAt: iso(createdAt),
    };

    act({
      companyId: id,
      type: "company_created",
      title: `${row.name} listeye eklendi`,
      description: `${row.sector} · ${row.employees} çalışan · ${row.district}`,
      at: iso(createdAt),
      refId: null,
    });

    // How many visits this company has behind it, by stage.
    const visitCount = { lead: 0, contacted: 1, interested: 2, proposal: 3, customer: 4, lost: 2 }[row.status];

    for (let v = 0; v < visitCount; v++) {
      const daysAgo = between(4, 90) + (visitCount - v) * 9;
      const at = addDays(today, -daysAgo);
      at.setHours(between(9, 16), pick([0, 15, 30, 45]), 0, 0);
      const visitId = `vst_${id}_${v + 1}`;
      const score = Math.min(10, 4 + v + between(0, 2));
      const probability = row.status === "lost" ? between(5, 15) : Math.min(95, 20 + v * 18 + between(0, 12));

      visits.push({
        id: visitId,
        companyId: id,
        visitDate: iso(at),
        durationMinutes: pick([30, 45, 60, 75, 90]),
        metPerson: row.contact,
        purpose: PURPOSES[Math.min(v, PURPOSES.length - 1)],
        summary: pick(SUMMARIES),
        problems: pick(PROBLEMS),
        opportunities: pick(OPPORTUNITIES),
        nextAction: pick(NEXT_ACTIONS),
        nextVisitDate: null,
        score,
        probability,
        notes: "",
        createdAt: iso(at),
        updatedAt: iso(at),
      });

      act({
        companyId: id,
        type: "visit_completed",
        title: `Ziyaret tamamlandı — ${row.contact}`,
        description: `Puan ${score}/10 · Kapanma ihtimali %${probability}`,
        at: iso(at),
        refId: visitId,
      });
    }

    if (row.status === "customer") {
      const at = addDays(today, -between(3, 40));
      act({
        companyId: id,
        type: "status_changed",
        title: "Müşteri oldu 🎉",
        description: `Aylık ${row.value?.toLocaleString("tr-TR")} ₺ sözleşme`,
        at: iso(at),
        refId: null,
      });
    }
    if (row.status === "lost") {
      act({
        companyId: id,
        type: "status_changed",
        title: "Kaybedildi",
        description: "Mevcut sağlayıcıyla devam etme kararı aldılar.",
        at: iso(addDays(today, -between(5, 30))),
        refId: null,
      });
    }

    companies.push(company);
  });

  /* ---- Planned visits: today, tomorrow, the rest of the week ---- */
  const plannable = companies.filter((c) => c.status !== "lost");
  const schedule: { offset: number; count: number; doneRatio: number }[] = [
    { offset: -2, count: 4, doneRatio: 1 },
    { offset: -1, count: 5, doneRatio: 1 },
    { offset: 0, count: 5, doneRatio: 0.4 },
    { offset: 1, count: 4, doneRatio: 0 },
    { offset: 2, count: 3, doneRatio: 0 },
    { offset: 3, count: 3, doneRatio: 0 },
    { offset: 4, count: 2, doneRatio: 0 },
    { offset: 6, count: 2, doneRatio: 0 },
  ];

  let planNo = 0;
  const used = new Set<string>();

  for (const day of schedule) {
    const date = toDateKey(addDays(today, day.offset));
    let hour = 9;
    for (let n = 0; n < day.count; n++) {
      const candidates = plannable.filter((c) => !used.has(`${date}:${c.id}`));
      const company = candidates[Math.floor(rand() * candidates.length)];
      if (!company) break;
      used.add(`${date}:${company.id}`);
      planNo += 1;

      const duration = pick([30, 45, 60]);
      const isDone = n / day.count < day.doneRatio;
      const planId = `pln_${String(planNo).padStart(3, "0")}`;

      plans.push({
        id: planId,
        companyId: company.id,
        date,
        startTime: `${String(hour).padStart(2, "0")}:${pick(["00", "30"])}`,
        durationMinutes: duration,
        purpose: pick(PURPOSES),
        note: pick(["", "", "Otoparkı arka sokakta", "Öğle arası 12:30-13:30 kapalı", "Randevu teyit edildi"]),
        status: isDone ? "done" : "planned",
        order: n,
        visitReportId: null,
        createdAt: iso(addDays(today, day.offset - between(1, 6))),
        updatedAt: iso(addDays(today, day.offset - between(0, 2))),
      });

      if (day.offset >= 0) {
        const target = companies.find((c) => c.id === company.id)!;
        if (!target.nextVisitAt || target.nextVisitAt > date) target.nextVisitAt = date;
      }

      if (!isDone) {
        act({
          companyId: company.id,
          type: "visit_planned",
          title: `Ziyaret planlandı — ${company.name}`,
          description: date,
          at: iso(addDays(today, day.offset - 1)),
          refId: planId,
        });
      }

      hour += 2;
      if (hour > 17) hour = 9;
    }
  }

  /* ---- Tasks ---- */
  const hot = companies.filter((c) => ["interested", "proposal"].includes(c.status));
  TASK_TITLES.forEach((title, i) => {
    const company = i < hot.length ? hot[i] : pick(companies);
    const done = i % 4 === 3;
    const created = addDays(today, -between(1, 14));
    tasks.push({
      id: `tsk_${String(i + 1).padStart(3, "0")}`,
      title,
      companyId: company.id,
      dueDate: toDateKey(addDays(today, between(-3, 9))),
      priority: pick(["low", "medium", "high", "urgent"]),
      done,
      createdAt: iso(created),
      updatedAt: iso(created),
      completedAt: done ? iso(addDays(today, -between(0, 3))) : null,
    });
  });

  /* ---- Notes ---- */
  const noteSeeds: { title: string; content: string; companyId: string | null; pinned: boolean }[] = [
    {
      title: "Satış konuşmasının açılışı",
      content:
        "İlk 90 saniyede teknik konuşma. \"Şu an bilgisayarlarınız bozulduğunda kimi arıyorsunuz?\" sorusuyla başla. Cevap \"tanıdık bir çocuk\" ise fırsat var demektir.\n\nAsla fiyatla başlama. Önce riski göster: yedek yok, lisans yok, sorumlu yok.",
      companyId: null,
      pinned: true,
    },
    {
      title: "Aylık paket fiyatlandırma",
      content:
        "Başlangıç: kullanıcı başı 450 ₺/ay (min. 10 kullanıcı)\nStandart: 650 ₺/ay — yedekleme + uç nokta güvenliği dahil\nPro: 900 ₺/ay — 4 saat SLA + aylık yerinde ziyaret\n\nİlk 3 ay %20 indirim yetkisi kendimde. Daha fazlası sözleşme süresi uzatılarak verilir.",
      companyId: null,
      pinned: true,
    },
    {
      title: "Ostim bölgesi haritası",
      content:
        "Ostim'de bir günde 5 ziyaret rahat çıkıyor. Sabah 09:00 Ostim girişinden başla, öğleden sonra İvedik'e geç. Siteler'i ayrı bir güne bırak, trafik yüzünden iki bölge aynı güne sığmıyor.",
      companyId: null,
      pinned: false,
    },
    {
      title: "Sık gelen itirazlar",
      content:
        "\"Bizim yeğen bakıyor\" → Yeğen tatile çıkınca ne oluyor? SLA yok.\n\"Pahalı\" → Bir günlük duruşun maliyetini hesaplat.\n\"Şu an ihtiyacımız yok\" → Yedeklerini son ne zaman test ettiklerini sor.",
      companyId: null,
      pinned: false,
    },
  ];

  noteSeeds.forEach((n, i) => {
    const at = addDays(today, -between(2, 30));
    notes.push({
      id: `nte_${String(i + 1).padStart(3, "0")}`,
      title: n.title,
      content: n.content,
      companyId: n.companyId,
      pinned: n.pinned,
      createdAt: iso(at),
      updatedAt: iso(at),
    });
  });

  companies.slice(0, 6).forEach((c, i) => {
    const at = addDays(today, -between(2, 20));
    const id = `nte_c${i + 1}`;
    notes.push({
      id,
      title: `${c.name} — görüşme notu`,
      content: pick([
        "Karar verici teknik değil, mali müşavirine danışıyor. Teklifi maliyet/tasarruf diliyle yaz.",
        "Sunucu odası klimasız. Yaz aylarında sıcaklık problemi yaşadıklarını söylediler — hızlı bir kazanım.",
        "İki ortak var, biri ikna oldu diğeri temkinli. Temkinli olanla ayrı bir toplantı ayarla.",
        "Bütçe dönemleri Ocak. Aralık ayında dönmek en doğrusu.",
      ]),
      companyId: c.id,
      pinned: false,
      createdAt: iso(at),
      updatedAt: iso(at),
    });
    act({
      companyId: c.id,
      type: "note_added",
      title: "Not eklendi",
      description: `${c.name} — görüşme notu`,
      at: iso(at),
      refId: id,
    });
  });

  activities.sort((a, b) => b.at.localeCompare(a.at));

  return { companies, visits, plans, tasks, notes, activities };
}
