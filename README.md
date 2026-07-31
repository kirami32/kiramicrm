# KİRAMİ CRM

Tek kişilik **yönetilen BT hizmetleri** şirketi için hızlı, sade ve güzel bir **satış CRM'i**.
ERP değil. Ticket sistemi değil. Tek işi var: **ilk 100 müşteriyi kazandırmak.**

Her şey **günlük saha ziyaretleri** etrafında kurgulandı — planla, ziyaret et, raporla, takip et.

---

## Ne var içinde

| Modül | Ne işe yarar |
|---|---|
| **Panel** | Bugün / yarın / bu haftanın ziyaretleri, tamamlanma yüzdesi, dönüşüm oranı, huni, 100 müşteri hedefi |
| **Firmalar** | Liste + kart görünümü, sektör/durum filtreleri, firma detay çekmecesi |
| **Pipeline** | Sürükle-bırak kanban — kartı taşı, firmanın aşaması değişsin |
| **Takvim** | Ay ve hafta görünümü, ziyaretleri günler arasında sürükle-bırak |
| **Günlük Plan** | Günün rotası; sırayı sürükleyerek değiştir, sıcak/soğuyan firmalardan tek tıkla ekle |
| **Ziyaret Raporları** | Ürünün kalbi — aşağıda ayrı başlık |
| **Akış** | Her firmanın başına gelen her şeyin kronolojik dökümü |
| **Görevler** | Geciken / bugün / bu hafta / sonrası kovalarına ayrılmış yapılacaklar |
| **Notlar** | Fiyat listesi, itiraz cevapları, bölge planı — sabitlenebilir |
| **Analiz** | Dönüşüm, haftalık tempo, ziyaret kalitesi, huni, sektör, puan dağılımı |

### Ziyaret raporu — en önemli sayfa

Ziyaretten çıkar çıkmaz doldurulur: tarih, süre, görüşülen kişi, amaç, özet, **tespit edilen
problemler**, **potansiyel fırsatlar**, sonraki adım, sonraki ziyaret tarihi, **ziyaret puanı
(1–10)**, **müşteri olma ihtimali (%)** ve serbest notlar.

Kaydettiğin anda arkada şunlar olur:

- Firmanın zaman çizelgesine düşer
- "Sonraki adım" yazdıysan → **otomatik görev** açılır
- "Sonraki ziyaret tarihi" verdiysen → **takvime otomatik ziyaret** eklenir
- O güne planlanmış ziyaret varsa → **"yapıldı" olarak kapanır**
- Firma hâlâ "Aday" ise → **"Temas Kuruldu"ya** taşınır

Bir sayfa doldurup dört yerde iş yapmamak için.

---

## Mimari

```
kiramicrm/
├── web/    Next.js 16 · React 19 · TypeScript · Tailwind v4   → Vercel
└── api/    Java 21 · Spring Boot 3.4 · JPA · Flyway           → Docker / Render / Railway
```

Arayüz, veriye **tek bir arayüz** üzerinden erişir (`web/src/lib/data/adapter.ts`) ve iki
uygulaması vardır:

| Adapter | Ne zaman | Kurulum |
|---|---|---|
| `LocalAdapter` | Varsayılan. Vercel demosu bunu kullanır. | Yok — tarayıcıda saklar |
| `RestAdapter` | Java backend'e bağlanır | `NEXT_PUBLIC_API_BASE` ayarla |

Uygulamanın geri kalanı hangisinin çalıştığını bilmez.

### Neden böyle

Sahada internet her zaman iyi olmuyor ve tek kişilik bir ekibin verisi kilobaytlarla ölçülüyor.
Tarayıcıda çalışan sürüm anında açılıyor, kurulum istemiyor; işler büyüyünce aynı arayüz
Java servisine bağlanıyor. **Kimlikler istemci tarafında üretiliyor** — bu yüzden tüm yazma
işlemleri `PUT /api/<kaynak>/{id}` biçiminde *upsert*.

---

## Çalıştırma

### Arayüz

```bash
cd web
npm install
npm run dev          # http://localhost:3000
```

Java backend'e bağlamak için `web/.env.local`:

```
NEXT_PUBLIC_API_BASE=http://localhost:8080
```

### Backend

```bash
cd api
./mvnw spring-boot:run        # http://localhost:8080
# Windows: .\mvnw.cmd spring-boot:run
```

Gereken: **JDK 21**. Maven'a gerek yok, wrapper kendini indirir.

- Swagger: <http://localhost:8080/swagger-ui.html>
- OpenAPI: <http://localhost:8080/v3/api-docs>
- H2 konsolu: <http://localhost:8080/h2-console> (JDBC `jdbc:h2:file:./data/kiramicrm`, kullanıcı `sa`)

Boş veritabanı ilk açılışta demo veri setiyle dolar. İstemezsen `kiramicrm.seed-on-start=false`.

### PostgreSQL ile

```bash
cd api
DATABASE_URL=jdbc:postgresql://localhost:5432/kiramicrm \
DATABASE_USERNAME=kiramicrm DATABASE_PASSWORD=kiramicrm \
./mvnw spring-boot:run -Dspring-boot.run.profiles=postgres
```

Bu profilde şemayı **Flyway** yönetir (`api/src/main/resources/db/migration`), Hibernate sadece
doğrular. H2 profilinde tam tersi: Hibernate şemayı üretir, Flyway kapalı.

### Docker

```bash
docker compose up --build     # api :8080, postgres :5432
```

---

## API

Hepsi `/api` altında; tamamı Swagger'da.

| Yol | Ne yapar |
|---|---|
| `GET /api/snapshot` | Arayüzün açılışta ihtiyaç duyduğu her şey, tek istekte |
| `POST /api/snapshot/reset` | Her şeyi siler; gövde boşsa demo veriyle doldurur |
| `GET/PUT/DELETE /api/companies[/{id}]` | Firmalar (silme, firmanın tüm geçmişini de siler) |
| `… /api/visits` | Ziyaret raporları |
| `… /api/plans` | Planlanan ziyaretler (`?from=&to=`) |
| `… /api/tasks` | Görevler (`?openOnly=true`) |
| `… /api/notes` | Notlar |
| `… /api/activities` | Aktivite akışı |
| `PUT /api/<kaynak>/batch` | Toplu yazma — rota sırası değiştirirken kullanılır |

---

## Tasarım kararları

**Görünüm**: Linear / Vercel / Stripe dilinde — gölge yerine kenarlık, sakin yüzeyler, yüksek
kontrastlı tipografi, tek bir kararlı vurgu rengi (`#5b5bd6`). 14px taban, `tabular-nums`,
Geist. Açık ve koyu tema ayrı ayrı seçildi; koyu tema açığın ters çevrilmiş hâli değil.

**Grafikler**: Analiz sayfasındaki renkler el yordamıyla değil, doğrulayıcıyla seçildi —
açıklık bandı, kroma tabanı, renk körlüğü ayrımı (CVD ΔE) ve zemin kontrastı, hem açık hem
koyu yüzeye karşı ayrı ayrı test edildi. Her grafiğin **tablo görünümü** var; kimlik hiçbir
zaman yalnızca renge bırakılmadı. Çift eksen yok.

**Klavye**: `⌘K` komut paleti · `g` + harf ile sayfalar arası geçiş · `c` yeni firma.

**Türkçe arama**: `normalize()` Türkçe karakterleri katlar — "ismail" yazınca "İsmail" bulunur.

---

## Test

```bash
cd web && npm run build && npx tsc --noEmit && npx eslint src
cd api && ./mvnw verify
```

Backend testleri gerçek Spring bağlamını ayağa kaldırır: upsert turu, yol/gövde id uyuşmazlığı,
404, firma silindiğinde geçmişin de silinmesi ve demo veri setinin kullanılabilirliği.

---

## Bilinen sınırlar

- Kimlik doğrulama yok. Tek kullanıcılı, tek kişilik bir araç olarak tasarlandı; internete
  açık bir yere koyacaksan önüne bir kimlik katmanı gerekir.
- `LocalAdapter` verisi tarayıcıda durur — tarayıcı verisini temizlersen gider. Kalıcılık
  istiyorsan Java backend'ini çalıştır.
- Backend Vercel'de barınmaz (Vercel Java çalıştırmaz). Docker imajı Render, Railway, Fly.io
  ya da kendi sunucun için hazır.
