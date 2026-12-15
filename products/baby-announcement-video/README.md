# Baby Announcement / Gender Reveal Video

Dikey 1080×1920, 18 sn, müzikli kişiye özel video. Kod: `src/baby-announcement-video/`.

## Sipariş teslimi
1. Etsy siparişindeki bilgilerle `orders/<siparişNo>.json` oluştur (`orders/example.json` örneği).
   Ultrason fotoğrafı geldiyse aynı klasöre koy, `photo` alanına dosya adını yaz.
2. `npm run baby:order -- products/baby-announcement-video/orders/<siparişNo>.json`
3. `delivered/<siparişNo>.mp4` dosyasını izle, Etsy'de "Complete order" ile yükle.

`type`: `reveal` (gender reveal) ya da `announcement`. Reveal'de `gender` şart (`boy`/`girl`).
Temalar: ivory, sage, blush, midnight (premium zarf tasarımı). Eski pastel tasarım için `"style": "pastel"` (sage, blush, sky, cream, lavender).

Siparişler (isimler, ultrason fotoğrafı, cinsiyet) git'e girmez: `orders/`, `delivered/` ve
`public/baby-announcement-video/orders/` .gitignore'da.

## Diğer komutlar
- `npm run baby:music-luxe`: premium tasarımın müzikleri. `npm run baby:music`: eski pastel tasarımın müzikleri.
- `npm run baby:etsy`: Etsy görselleri ve tanıtım videoları → `listing/media/`.
- İlan metinleri: `listing/listing.md`.
