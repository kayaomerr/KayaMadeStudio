# Birthday Party Video Invitation

Doğum günü partisi için kişiye özel video davetiye. Dikey 1080×1920 MP4, mühürde yaş, finalde "Happy Birthday" melodisi.
Düğün davetiyesi altyapısını kullanır (`kind: "party"`, `party: "birthday"`); sipariş JSON'unda `kind: "birthday"`.

- Sipariş: `npm run bdayparty:order -- products/birthday-party-invitation/orders/<sipariş>` → `delivered/<sipariş>.mp4`
- Örnek: `orders/example` (Olivia, 40, sage)
- Varsayılan müzik (Studio önizlemesi için): `npm run bdayparty:music`
- İlan metni ve görseller: `listing/`

Alıcı bilgileri özel veridir: `orders/` (örnek dışında) ve `delivered/` git'e girmez.
