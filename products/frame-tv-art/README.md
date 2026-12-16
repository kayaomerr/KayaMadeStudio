# Frame TV Art (anında indirme)

Samsung The Frame ve her 16:9 ekran için 4K (3840×2160) tablo setleri. Tamamen kodla çizilir; fotoğraf
ya da yapay zekâ kullanılmaz. Siparişe özel değil: alıcı satın alınca dosyaları Etsy'den kendisi indirir.

- Tablolar: `src/frame-tv-art/FrameArt.tsx` (Studio'da FrameArt klasörü)
- Etsy görselleri: `src/frame-tv-art/EtsyAssets.tsx` (oda mockup'ı, set ızgarası, nasıl kullanılır)
- Üret: `npm run frame:export -- [winter|boho|love]`
  - `files/<set>/NN-<ad>-4k.jpg`: Etsy'ye "Digital files" olarak yüklenecek 4 dosya (git dışında)
  - `listing/media/<set>/`: ilan görselleri
- İlan metinleri: `listing/listing.md`
