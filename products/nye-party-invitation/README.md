# NYE Party Video Invitation

Yılbaşı partisi için kişiye özel video davetiye. Dikey 1080×1920 MP4, finalde havai fişek ve "Auld Lang Syne".
Düğün davetiyesi altyapısını kullanır (`kind: "party"`).

- Sipariş: `npm run party:order -- products/nye-party-invitation/orders/<sipariş>` → `delivered/<sipariş>.mp4`
- Örnek: `orders/example`
- Varsayılan müzik (Studio önizlemesi için): `npm run party:music`
- İlan metni ve görseller: `listing/`

Alıcı bilgileri özel veridir: `orders/` (örnek dışında) ve `delivered/` git'e girmez.
