# New Year's Eve Countdown Video

Yılbaşı partisinde TV'de açılan geri sayım videosu (1920×1080). Kod: `src/nye-countdown-video/`.

- 60 ya da 180 saniyelik geri sayım + 28 saniyelik gece yarısı kutlaması (havai fişek, konfeti, "Happy New Year", Auld Lang Syne).
- Temalar: gold, silver, midnight. Kişiye özel sürümde isim başlık olur ve gece yarısı mesajın yanında görünür.
- Havai fişek zamanları `src/nye-countdown-video/schedule.json`; müzik aynı dosyayı okur.

## Komutlar
- `npm run nye:music`: müzikleri üretir (`public/nye-countdown-video/nye-60.wav`, `nye-180.wav`). Dosyalar büyük olduğu için git'e girmez; render'dan önce bir kez çalıştır.
- `npm run nye:downloads`: hazır indirme ilanlarının 6 MP4'ü (`listing/downloads/`).
- `npm run nye:etsy`: Etsy görselleri ve 15 sn'lik önizleme videoları (`listing/media/`).
- `npm run nye:order -- products/nye-countdown-video/orders/<sipariş>.json`: kişiye özel sipariş (`delivered/<orderId>.mp4`).

Sandbox'ta render için komutların sonuna `--browser-executable=...` eklenir.

## Sipariş
Etsy'deki kişiselleştirme kutularını `orders/<orderId>.json` olarak kaydet (bkz. `orders/example.json`): name, theme, countdown ("1 minute" / "3 minutes"), message. Sipariş dosyaları git'e girmez.

## Etsy'ye yüklenen dosyalar
Etsy'deki hazır indirme ilanlarında `listing/downloads/etsy/` altındaki sürümler var (her biri 10 MB altı: H.264 iki geçiş veryslow; 1 dk 720k video + 128k ses, 3 dk 260k video + 112k ses). Kalite orijinalle gözle aynı. Yeniden yüklemek gerekirse bunları kullan.
