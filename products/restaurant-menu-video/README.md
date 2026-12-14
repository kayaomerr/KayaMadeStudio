# Restaurant Menu Video (TV menü videosu)

Kafe ve restoranların TV'sinde sürekli dönen, kişiye özel menü videosu (MP4, 1920x1080).
Koyu, sıcak tarz: solda büyük ürün fotoğrafı ve öne çıkan ürün kartı, sağda menü listesi.
Menü 1-3 ekrana bölünür (ekran başına en fazla 8 ürün), her ekran 8 sn görünür, video kesintisiz döner.

Durum: kafe şablonu ve sipariş komutu hazır. Etsy görselleri ve ilan metni henüz yok.

## Sipariş nasıl üretilir

1. `orders/` içine sipariş klasörü aç (ör. `orders/1234567/`), alıcının logo ve fotoğraflarını oraya koy.
2. `order.json` yaz (örnek: `orders/example.json`): işletme adı, slogan, logo, renk, para birimi, alt not.
3. `menu.txt` yaz (örnek: `orders/example-menu.txt`): alıcının menüsünü şu biçimde yapıştır:

```
## Coffee | photo: cappuccino.jpg
* Most loved | House Cappuccino | Silky foam | 4.25
Espresso | Double shot | 3.00
Cold Brew (New) | 4.75
```

- `## Başlık` yeni ekran açar (en fazla 3). `photo:` isteğe bağlı; yoksa çizim çıkar (`icon: cup|tea|croissant|cake|toast|glass`, başlıktan tahmin edilir).
- `*` ile başlayan satır öne çıkan ürün: etiket | ad | açıklama | fiyat. Yazılmazsa bölümün ilk ürünü kullanılır.
- Ürün: `ad | açıklama | fiyat` ya da `ad | fiyat`. Ada eklenen `(New)` küçük etiket olur. Fiyattaki $, €, ₺, TL silinir.

4. `npm run menu:order -- products/restaurant-menu-video/orders/1234567/order.json`
5. Çıktı `delivered/<orderId>.mp4`. Etsy'de siparişe yükle, "Complete order".

Renkler: Gold, Sage, Terracotta, Rose, Cream ya da `#RRGGBB`. € ve ₺ otomatik olarak fiyattan sonra yazılır.
Yabancı dilde menü için `priceLabel` (rozetteki "Only") ve `featuredLabel` (varsayılan "Most loved") çevrilir.

Örnek video: `npm run menu:sample`

| Klasör | İçerik | GitHub'a gider mi |
|---|---|---|
| `orders/` | Siparişler (JSON, menü, logo, fotoğraf) | Hayır (example hariç) |
| `orders/tests/` | Test menüleri (uzun Almanca, Türkçe ₺) | Hayır |
| `delivered/` | Bitmiş MP4'ler | Hayır |

Kod: `src/restaurant-menu-video/MenuVideo.tsx` (kompozisyon `CafeMenu`), `scripts/restaurant-menu-video/order.mjs`.
Örnek fotoğraflar: `public/restaurant-menu-video/samples/` (Pexels, kaynaklar SOURCES.md içinde).
Boyut: 3 ekranlık fotoğraflı 24 sn video yaklaşık 6-7 MB (Etsy sınırı dosya başına 20 MB).
