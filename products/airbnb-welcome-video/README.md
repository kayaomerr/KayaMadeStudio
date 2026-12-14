# Airbnb Welcome Video

Ev sahiplerine özel, telefona uygun 28 saniyelik check-in videosu (MP4, 1080x1920).
Adres, giriş saati, kapı kodu, Wi-Fi, ev kuralları ve çıkış adımlarını gösterir.

## Bu klasörde ne var

| Klasör | İçerik | GitHub'a gider mi |
|---|---|---|
| `listing/listing.md` | Etsy ilan başlığı, etiketler, açıklama, fiyat | Evet |
| `listing/order-form.md` | Alıcıdan istenen 20 soru | Evet |
| `listing/media/` | Etsy'ye yüklenecek 5 görsel + 12 sn önizleme videosu | Hayır (komutla üretilir) |
| `orders/` | Gelen siparişler (JSON + ev fotoğrafı) | Hayır, gizli bilgi içerir |
| `orders/example.json` | Örnek sipariş, yeni sipariş için kopyala | Evet |
| `orders/tests/` | Uzun metin testleri | Hayır |
| `delivered/` | Alıcıya gönderilecek bitmiş MP4'ler | Hayır |

## Komutlar (proje kök klasöründe)

| Komut | Ne yapar |
|---|---|
| `npm run dev` | Remotion Studio'yu açar |
| `npm run airbnb:order -- products/airbnb-welcome-video/orders/<sipariş>.json` | Siparişten videoyu üretir → `delivered/<id>.mp4` |
| `npm run airbnb:etsy` | Etsy görsellerini ve önizleme videosunu üretir → `listing/media/` |
| `npm run airbnb:sample` | Örnek şablonu üretir → `delivered/sample.mp4` |
| `npm run airbnb:music` | Telifsiz arka plan müziğini yeniden üretir |

## Sipariş geldiğinde

1. `orders/example.json`'u kopyala, sipariş numarasıyla adlandır (ör. `orders/3141592.json`).
2. Alıcının cevaplarını doldur. Ev fotoğrafını aynı klasöre koy, `"photo"` alanına dosya adını yaz.
3. `npm run airbnb:order -- products/airbnb-welcome-video/orders/3141592.json`
4. `delivered/3141592.mp4`'ü izle, kontrol et, Etsy'den alıcıya gönder.
