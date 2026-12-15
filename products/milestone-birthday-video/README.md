# Milestone Birthday Video ("This Is Your Life")

30, 40, 50, 60... yaş günleri için fotoğraflarla hayat hikâyesi videosu (dikey 1080×1920). Kod: `src/milestone-birthday-video/BirthdayVideo.tsx`, Love Story ile aynı sahne (StoryStage).

- Mühürlü zarf (mühürde yaş), kapak kartında altın varakla büyük yaş rakamı ve isim.
- 1-15 fotoğraf, eskiden yeniye baskı olarak düşer, altına notu yazılır.
- Final kartı "Happy 60th Birthday", mesaj ve imza; müzikte "Happy Birthday" melodisi (1893, kamu malı).
- Temalar: ivory, blush, sage, noir, midnight. Süre: 6 fotoğraf 48 sn, 15 fotoğraf 79 sn.

## Komutlar
- `npm run birthday:music`: Studio önizlemesi için örnek müzik (`public/milestone-birthday-video/birthday-8.wav`, git'e girmez).
- `npm run birthday:order -- products/milestone-birthday-video/orders/<sipariş>`: kişiye özel video (`delivered/<orderId>.mp4`). Alanlar scriptin başında; örnek `orders/example/`.

Sipariş fotoğrafları ve bilgileri git'e girmez.
