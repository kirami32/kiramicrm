<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## KİRAMİ CRM — proje kuralları

- Tüm arayüz metinleri **Türkçe**. Kod, tip ve yorumlar İngilizce.
- Veriye asla doğrudan erişme; her şey `src/lib/store.ts` (Zustand) üzerinden geçer, o da
  `src/lib/data/adapter.ts` arayüzünü kullanır. Yeni bir depolama biçimi eklemek istersen
  yeni bir adapter yaz, çağrı yerlerini değiştirme.
- **Saat okuma kuralı:** render sırasında `new Date()` / `Date.now()` çağırma. `@/lib/today`
  içindeki `useToday()` / `useTodayKey()` kullan — saat harici bir kaynak olarak
  `useSyncExternalStore` ile okunuyor.
- **Effect içinde setState yok.** Dialog formları kapanınca Radix tarafından unmount edildiği
  için state'ini mount anında `useState` başlangıç değerinden alır; sıfırlama effect'i yazma.
- Renkler `globals.css` içindeki token'lardan gelir. Grafik renkleri dataviz doğrulayıcısıyla
  seçildi — elle değiştirmeden önce yeniden doğrula.
- Değişiklikten sonra: `npm run build && npx tsc --noEmit && npx eslint src`.
