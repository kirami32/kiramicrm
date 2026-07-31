package com.kirami.crm.service;

import com.kirami.crm.api.Dtos;
import com.kirami.crm.domain.ActivityType;
import com.kirami.crm.domain.CompanyStatus;
import com.kirami.crm.domain.PlanStatus;
import com.kirami.crm.domain.Priority;
import com.kirami.crm.domain.VisitPurpose;
import java.math.BigDecimal;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import org.springframework.stereotype.Component;

/**
 * A believable starting dataset so a fresh install is never an empty screen.
 * Shapes are deterministic; every date is anchored to today, so the dashboard
 * is alive whenever the service is first started.
 */
@Component
public class DemoDataFactory {

  private static final ZoneId TZ = ZoneId.of("Europe/Istanbul");

  private record Row(
      String name,
      String sector,
      int employees,
      String contact,
      String district,
      String provider,
      CompanyStatus status,
      Integer value) {}

  private static final List<Row> ROWS =
      List.of(
          new Row("Anadolu Metal Sanayi", "Üretim", 145, "Kemal Aydın", "Ostim", "Kendi personeli", CompanyStatus.CUSTOMER, 24000),
          new Row("Ege Lojistik A.Ş.", "Lojistik", 78, "Nurten Şahin", "İvedik", "Bilinmiyor", CompanyStatus.CUSTOMER, 16500),
          new Row("Doruk Yapı İnşaat", "İnşaat", 52, "Serkan Öztürk", "Çankaya", "Yok", CompanyStatus.CUSTOMER, 12000),
          new Row("Nova Diş Polikliniği", "Sağlık", 24, "Dr. Elif Kaya", "Kızılay", "Freelancer", CompanyStatus.CUSTOMER, 7500),
          new Row("Başkent Gıda Toptan", "Gıda", 96, "Hakan Demirel", "Sincan", "Rakip MSP", CompanyStatus.CUSTOMER, 18000),
          new Row("Arge Yazılım Teknoloji", "Yazılım", 34, "Burcu Yıldız", "Bilkent", "Kendi personeli", CompanyStatus.PROPOSAL, 14000),
          new Row("Kartal Otomotiv Servis", "Otomotiv", 41, "Murat Çelik", "Ostim", "Yok", CompanyStatus.PROPOSAL, 9500),
          new Row("Selen Tekstil", "Tekstil", 210, "Ayşe Korkmaz", "Ostim", "Rakip MSP", CompanyStatus.PROPOSAL, 32000),
          new Row("Meridyen Hukuk Bürosu", "Hukuk", 18, "Av. Cem Aksoy", "Çankaya", "Freelancer", CompanyStatus.PROPOSAL, 6800),
          new Row("Vira Enerji Sistemleri", "Enerji", 63, "Onur Tan", "Eryaman", "Bilinmiyor", CompanyStatus.INTERESTED, 15000),
          new Row("Pamir Turizm & Otel", "Otelcilik", 88, "Deniz Arslan", "Ulus", "Kendi personeli", CompanyStatus.INTERESTED, 21000),
          new Row("Akın Mali Müşavirlik", "Muhasebe", 22, "Gülay Akın", "Kızılay", "Yok", CompanyStatus.INTERESTED, 5400),
          new Row("Zirve Koleji", "Eğitim", 130, "Fatih Uzun", "Etimesgut", "Rakip MSP", CompanyStatus.INTERESTED, 26000),
          new Row("Beta Medikal Cihazlar", "Sağlık", 45, "Sinem Doğan", "Balgat", "Freelancer", CompanyStatus.INTERESTED, 11000),
          new Row("Öz Sarı Nakliyat", "Lojistik", 37, "İsmail Sarı", "Sincan", "Yok", CompanyStatus.INTERESTED, 8200),
          new Row("Işık Elektrik Malzeme", "Perakende", 29, "Tolga Işık", "Ostim", "Bilinmiyor", CompanyStatus.CONTACTED, 6000),
          new Row("Marmara Plastik", "Üretim", 112, "Recep Kılıç", "İvedik", "Kendi personeli", CompanyStatus.CONTACTED, 19000),
          new Row("Nar Reklam Ajansı", "Diğer", 16, "Melis Ergün", "Çankaya", "Yok", CompanyStatus.CONTACTED, 4200),
          new Row("Kule Gayrimenkul", "İnşaat", 27, "Bora Tekin", "Oran", "Freelancer", CompanyStatus.CONTACTED, 5600),
          new Row("Vadi Market Zinciri", "Perakende", 240, "Hüseyin Ak", "Mamak", "Rakip MSP", CompanyStatus.CONTACTED, 38000),
          new Row("Ceyhun Makina", "Üretim", 58, "Ceyhun Bal", "Ostim", "Bilinmiyor", CompanyStatus.CONTACTED, 9800),
          new Row("Yıldırım Kargo", "Lojistik", 64, "Emre Yıldırım", "Etimesgut", "Bilinmiyor", CompanyStatus.LEAD, null),
          new Row("Palet Mobilya", "Üretim", 33, "Seda Güneş", "Siteler", "Bilinmiyor", CompanyStatus.LEAD, null),
          new Row("Ada Veteriner Kliniği", "Sağlık", 11, "Dr. Can Ada", "Batıkent", "Yok", CompanyStatus.LEAD, null),
          new Row("Kervan Un Fabrikası", "Gıda", 74, "Yusuf Kervan", "Polatlı", "Kendi personeli", CompanyStatus.LEAD, null),
          new Row("Ufuk Cam Sanayi", "Üretim", 91, "Levent Ufuk", "Sincan", "Bilinmiyor", CompanyStatus.LEAD, null),
          new Row("Panorama Mimarlık", "İnşaat", 14, "Zeynep Bulut", "Çayyolu", "Yok", CompanyStatus.LEAD, null),
          new Row("Trend Ayakkabı", "Perakende", 26, "Okan Şen", "Kızılay", "Bilinmiyor", CompanyStatus.LEAD, null),
          new Row("Global Kimya", "Üretim", 155, "Ahmet Duran", "Ostim", "Rakip MSP", CompanyStatus.LOST, null),
          new Row("Sıla Yayıncılık", "Eğitim", 19, "Pınar Sıla", "Bahçelievler", "Kendi personeli", CompanyStatus.LOST, null));

  private static final List<String> SUMMARIES =
      List.of(
          "Sunucu odasını ve mevcut ağ altyapısını yerinde inceledik. Beklediğimden daha eski bir kurulum var.",
          "Yönetimle 40 dakikalık bir toplantı yaptık. Bütçe onayı için yönetim kuruluna sunum istiyorlar.",
          "Karar vericiyle ilk kez yüz yüze görüştüm. İlgi seviyesi yüksek, teknik ekipleri yok.",
          "Teklifi kalem kalem gözden geçirdik. Fiyattan çok SLA süreleri konuşuldu.",
          "Kısa bir hatır ziyareti oldu ama iki yeni ihtiyaç ortaya çıktı.",
          "Yedekleme durumunu sorguladım. Hiçbir düzenli yedek alınmadığını öğrendim.");

  private static final List<String> PROBLEMS =
      List.of(
          "Yedekleme yok, tüm veri tek bir NAS üzerinde ve RAID bile kurulu değil.",
          "Windows Server 2012 hâlâ üretimde, destek süresi çoktan bitmiş.",
          "Ofiste tek bir modem var, misafir ağı ile şirket ağı ayrılmamış.",
          "Antivirüs lisansları 8 ay önce dolmuş, kimse fark etmemiş.",
          "IT işlerini muhasebe müdürü yürütüyor, kendi işine vakit kalmıyor.",
          "Kamera kayıtları 3 gün sonra siliniyor, yasal saklama süresini karşılamıyor.");

  private static final List<String> OPPORTUNITIES =
      List.of(
          "Yönetilen yedekleme + felaket kurtarma paketi doğrudan satılabilir.",
          "30 kullanıcılık Microsoft 365 geçişi ve sonrasında aylık yönetim sözleşmesi.",
          "Ağ yenileme projesi (switch + access point) tek seferlik ciro, ardından bakım.",
          "İkinci şubeleri açılıyor, tüm kurulum bize verilebilir.",
          "Uç nokta güvenliği için aylık kullanıcı başı model önerilebilir.",
          "Sunucu sanallaştırma + donanım yenileme, 6 aylık vadeli.");

  private static final List<String> NEXT_ACTIONS =
      List.of(
          "Yedekleme çözümü için 2 seçenekli fiyat teklifi hazırla ve Cuma'ya kadar gönder.",
          "Yönetim kuruluna sunulacak tek sayfalık özet doküman hazırla.",
          "Mevcut sunucunun envanterini çıkarmak için teknik bir keşif günü ayarla.",
          "Referans müşteri listesi ve 2 vaka çalışması ilet.",
          "Sözleşme taslağını hukuk birimlerine gönder.",
          "İki hafta sonra hatır telefonu at, karar sürecini sor.");

  private static final List<String> TASK_TITLES =
      List.of(
          "Teklif dokümanını hazırla",
          "Referans listesini mail at",
          "Sunucu envanteri için keşif randevusu al",
          "Sözleşme taslağını gözden geçir",
          "Fiyat revizyonu yap ve ilet",
          "Karar vericiyi ara",
          "Demo ortamı hazırla",
          "Yedekleme raporunu paylaş",
          "Fatura kesimi için muhasebeye bilgi ver",
          "LinkedIn üzerinden ikinci kişiye ulaş");

  private static final List<VisitPurpose> PURPOSES =
      List.of(
          VisitPurpose.FIRST,
          VisitPurpose.DISCOVERY,
          VisitPurpose.DEMO,
          VisitPurpose.PROPOSAL,
          VisitPurpose.NEGOTIATION,
          VisitPurpose.FOLLOWUP);

  private final Clock clock;

  public DemoDataFactory() {
    this(Clock.system(TZ));
  }

  DemoDataFactory(Clock clock) {
    this.clock = clock;
  }

  public Dtos.SnapshotDto build() {
    Random rnd = new Random(20260731L);
    LocalDate today = LocalDate.now(clock);

    List<Dtos.CompanyDto> companies = new ArrayList<>();
    List<Dtos.VisitReportDto> visits = new ArrayList<>();
    List<Dtos.PlannedVisitDto> plans = new ArrayList<>();
    List<Dtos.TaskItemDto> tasks = new ArrayList<>();
    List<Dtos.NoteDto> notes = new ArrayList<>();
    List<Dtos.ActivityDto> activities = new ArrayList<>();

    for (int i = 0; i < ROWS.size(); i++) {
      Row row = ROWS.get(i);
      String id = "cmp_%03d".formatted(i + 1);
      String slug = slug(row.name());
      LocalDate created = today.minusDays(40 + rnd.nextInt(160));

      companies.add(
          new Dtos.CompanyDto(
              id,
              row.name(),
              row.sector(),
              row.employees(),
              row.contact(),
              "+90 5%02d %03d %02d %02d".formatted(30 + rnd.nextInt(26), 100 + rnd.nextInt(900), 10 + rnd.nextInt(90), 10 + rnd.nextInt(90)),
              "%s@%s.com.tr".formatted(slug(lastWord(row.contact())), slug),
              "%s, Ankara".formatted(row.district()),
              "https://www.google.com/maps/search/?api=1&query="
                  + URLEncoder.encode(row.name() + " " + row.district() + " Ankara", StandardCharsets.UTF_8),
              "https://www.%s.com.tr".formatted(slug),
              row.provider(),
              row.status(),
              null,
              "",
              List.of(),
              row.value() == null ? null : BigDecimal.valueOf(row.value()),
              at(created, 9, 0),
              at(created, 9, 0)));

      activities.add(
          new Dtos.ActivityDto(
              "act_c%03d".formatted(i + 1),
              id,
              ActivityType.COMPANY_CREATED,
              row.name() + " listeye eklendi",
              "%s · %d çalışan · %s".formatted(row.sector(), row.employees(), row.district()),
              at(created, 9, 0),
              null));

      int visitCount =
          switch (row.status()) {
            case LEAD -> 0;
            case CONTACTED -> 1;
            case INTERESTED, LOST -> 2;
            case PROPOSAL -> 3;
            case CUSTOMER -> 4;
          };

      for (int v = 0; v < visitCount; v++) {
        LocalDate day = today.minusDays(4L + rnd.nextInt(87) + (long) (visitCount - v) * 9);
        String visitId = "vst_%s_%d".formatted(id, v + 1);
        int score = Math.min(10, 4 + v + rnd.nextInt(3));
        int probability =
            row.status() == CompanyStatus.LOST ? 5 + rnd.nextInt(11) : Math.min(95, 20 + v * 18 + rnd.nextInt(13));

        visits.add(
            new Dtos.VisitReportDto(
                visitId,
                id,
                at(day, 9 + rnd.nextInt(8), rnd.nextInt(4) * 15),
                List.of(30, 45, 60, 75, 90).get(rnd.nextInt(5)),
                row.contact(),
                PURPOSES.get(Math.min(v, PURPOSES.size() - 1)),
                pick(SUMMARIES, rnd),
                pick(PROBLEMS, rnd),
                pick(OPPORTUNITIES, rnd),
                pick(NEXT_ACTIONS, rnd),
                null,
                score,
                probability,
                "",
                at(day, 18, 0),
                at(day, 18, 0)));

        activities.add(
            new Dtos.ActivityDto(
                "act_v_%s".formatted(visitId),
                id,
                ActivityType.VISIT_COMPLETED,
                "Ziyaret tamamlandı — " + row.contact(),
                "Puan %d/10 · Kapanma ihtimali %%%d".formatted(score, probability),
                at(day, 18, 5),
                visitId));
      }
    }

    // Planned visits: two days behind, today, and the rest of the week ahead.
    int[][] schedule = {{-2, 4, 100}, {-1, 5, 100}, {0, 5, 40}, {1, 4, 0}, {2, 3, 0}, {3, 3, 0}, {4, 2, 0}, {6, 2, 0}};
    List<Dtos.CompanyDto> plannable =
        companies.stream().filter(c -> c.status() != CompanyStatus.LOST).toList();

    int planNo = 0;
    for (int[] day : schedule) {
      LocalDate date = today.plusDays(day[0]);
      int hour = 9;
      for (int n = 0; n < day[1]; n++) {
        Dtos.CompanyDto company = plannable.get(rnd.nextInt(plannable.size()));
        planNo++;
        boolean done = (n * 100.0 / day[1]) < day[2];

        plans.add(
            new Dtos.PlannedVisitDto(
                "pln_%03d".formatted(planNo),
                company.id(),
                date,
                "%02d:%s".formatted(hour, rnd.nextBoolean() ? "00" : "30"),
                List.of(30, 45, 60).get(rnd.nextInt(3)),
                pick(PURPOSES, rnd),
                "",
                done ? PlanStatus.DONE : PlanStatus.PLANNED,
                n,
                null,
                at(date.minusDays(2), 12, 0),
                at(date.minusDays(1), 12, 0)));

        hour += 2;
        if (hour > 17) hour = 9;
      }
    }

    List<Dtos.CompanyDto> hot =
        companies.stream()
            .filter(c -> c.status() == CompanyStatus.INTERESTED || c.status() == CompanyStatus.PROPOSAL)
            .toList();

    for (int i = 0; i < TASK_TITLES.size(); i++) {
      Dtos.CompanyDto company = i < hot.size() ? hot.get(i) : companies.get(rnd.nextInt(companies.size()));
      boolean done = i % 4 == 3;
      LocalDate created = today.minusDays(1L + rnd.nextInt(14));

      tasks.add(
          new Dtos.TaskItemDto(
              "tsk_%03d".formatted(i + 1),
              TASK_TITLES.get(i),
              company.id(),
              today.plusDays(rnd.nextInt(13) - 3L),
              Priority.values()[rnd.nextInt(Priority.values().length)],
              done,
              at(created, 9, 0),
              at(created, 9, 0),
              done ? at(today.minusDays(rnd.nextInt(4)), 15, 0) : null));
    }

    notes.add(
        new Dtos.NoteDto(
            "nte_001",
            "Satış konuşmasının açılışı",
            """
            İlk 90 saniyede teknik konuşma. "Şu an bilgisayarlarınız bozulduğunda kimi arıyorsunuz?" \
            sorusuyla başla. Cevap "tanıdık bir çocuk" ise fırsat var demektir.

            Asla fiyatla başlama. Önce riski göster: yedek yok, lisans yok, sorumlu yok.""",
            null,
            true,
            at(today.minusDays(20), 20, 0),
            at(today.minusDays(20), 20, 0)));

    notes.add(
        new Dtos.NoteDto(
            "nte_002",
            "Aylık paket fiyatlandırma",
            """
            Başlangıç: kullanıcı başı 450 ₺/ay (min. 10 kullanıcı)
            Standart: 650 ₺/ay — yedekleme + uç nokta güvenliği dahil
            Pro: 900 ₺/ay — 4 saat SLA + aylık yerinde ziyaret

            İlk 3 ay %20 indirim yetkisi kendimde. Daha fazlası sözleşme süresi uzatılarak verilir.""",
            null,
            true,
            at(today.minusDays(12), 20, 0),
            at(today.minusDays(12), 20, 0)));

    notes.add(
        new Dtos.NoteDto(
            "nte_003",
            "Ostim bölgesi haritası",
            """
            Ostim'de bir günde 5 ziyaret rahat çıkıyor. Sabah 09:00 Ostim girişinden başla, \
            öğleden sonra İvedik'e geç. Siteler'i ayrı bir güne bırak, trafik yüzünden iki bölge \
            aynı güne sığmıyor.""",
            null,
            false,
            at(today.minusDays(6), 20, 0),
            at(today.minusDays(6), 20, 0)));

    activities.sort((a, b) -> b.at().compareTo(a.at()));

    return new Dtos.SnapshotDto(companies, visits, plans, tasks, notes, activities);
  }

  private Instant at(LocalDate date, int hour, int minute) {
    return date.atTime(LocalTime.of(hour, minute)).atZone(TZ).toInstant();
  }

  private static <T> T pick(List<T> list, Random rnd) {
    return list.get(rnd.nextInt(list.size()));
  }

  private static String lastWord(String value) {
    String[] parts = value.trim().split("\\s+");
    return parts[parts.length - 1];
  }

  private static String slug(String value) {
    return value
        .toLowerCase(new java.util.Locale.Builder().setLanguage("tr").build())
        .replace("ı", "i")
        .replace("ğ", "g")
        .replace("ü", "u")
        .replace("ş", "s")
        .replace("ö", "o")
        .replace("ç", "c")
        .replaceAll("[^a-z0-9]+", "");
  }
}
