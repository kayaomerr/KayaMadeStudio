# KayaMadeStudio

Etsy'de satılan dijital ürünler. Remotion ile üretilir.

## Airbnb check-in videosu (kişiye özel MP4)

| Komut | Ne yapar |
|---|---|
| `npm run dev` | Remotion Studio'yu açar |
| `npm run order:airbnb -- orders/<sipariş>.json` | Siparişten videoyu üretir → `out/orders/<id>.mp4` |
| `npm run render:airbnb` | Örnek şablonu render eder |
| `npm run etsy:airbnb` | Etsy önizleme videosu + 5 ürün görseli → `out/etsy/` |
| `npm run music:airbnb` | Telifsiz arka plan müziğini yeniden sentezler |

- Alıcıya gönderilecek form: `etsy/order-form.md`
- İlan metni ve etiketler: `etsy/listing.md`
- Gerçek siparişler `orders/` içinde durur ve git'e girmez.
