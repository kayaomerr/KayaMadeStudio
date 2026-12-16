// Etsy siparişinden kişiye özel anma videosu ("In Loving Memory") üretir.
// Kullanım: npm run memorial:order -- products/memorial-video/orders/<sipariş-klasörü>
// Klasörde:
//   order.json   sipariş bilgileri (bkz. orders/example/order.json)
//   fotoğraflar  1-25 fotoğraf (jpg / png / heic / webp), eskiden yeniye. Sıra: order.json'daki "photos"
//                listesi; yoksa dosya adı sırası. captions.txt varsa her satır sıradaki fotoğrafın notu.
// Çıktı: products/memorial-video/delivered/<orderId>.mp4
//
// order.json alanları:
//   orderId    Etsy sipariş numarası
//   name       "Margaret Ellis"                              (zorunlu)
//   dates      "1948 — 2026" ya da "March 3, 1941 — November 12, 2026" (isteğe bağlı)
//   tribute    kapakta isimden sonraki satır, ör. "Beloved mother, grandmother & friend" (isteğe bağlı)
//   intro      zarfın üstündeki yazı (varsayılan "Celebrating a beautiful life")
//   title      fotoğraflar sırasında üstteki satır (varsayılan "In Loving Memory")
//   headline   final kartı başlığı (varsayılan "Forever in our hearts")
//   message    final kartındaki mesaj, 1-2 cümle
//   closing    imzanın üstündeki satır (varsayılan "with love always,")
//   signature  imza, ör. "Your family"                       (zorunlu)
//   theme      ivory | dove | sage | noir | midnight         (varsayılan ivory)
//   photos     [{ "file": "01.jpg", "caption": "1948 · The early years" }, ...]
//   music      true/false (varsayılan true)
// JSON'dan sonraki ek argümanlar remotion render'a aynen geçer (ör. --browser-executable=...).
//
// Alıcı fotoğrafları ve bilgileri özel veridir: orders/ ve public/memorial-video/orders git'e girmez.
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { basename, extname, join, resolve } from "node:path";

const fail = (msg) => {
  console.error(`Hata: ${msg}`);
  process.exit(1);
};
const warn = (msg) => console.warn(`Uyarı: ${msg}`);
const s = (v) => String(v ?? "").trim();

const dir = process.argv[2];
if (!dir || !existsSync(join(dir, "order.json")))
  fail(
    "Kullanım: npm run memorial:order -- products/memorial-video/orders/<klasör> (içinde order.json olmalı)",
  );
const order = JSON.parse(readFileSync(join(dir, "order.json"), "utf8"));
const passArgs = process.argv.slice(3);
const id = s(order.orderId || basename(resolve(dir))).replace(/[^\w-]/g, "_");

const name = s(order.name);
if (!name) fail('name boş olamaz (ör. "Margaret Ellis").');
const signature = s(order.signature);
if (!signature) fail('signature boş olamaz (ör. "Your family").');
const THEMES = ["ivory", "dove", "sage", "noir", "midnight"];
const theme = s(order.theme).toLowerCase() || "ivory";
if (!THEMES.includes(theme))
  fail(
    `theme şunlardan biri olmalı: ${THEMES.join(", ")} (gelen: "${order.theme}")`,
  );
for (const [k, max] of [
  ["name", 32],
  ["dates", 36],
  ["tribute", 70],
  ["intro", 32],
  ["title", 32],
  ["headline", 30],
  ["message", 110],
  ["closing", 28],
  ["signature", 26],
])
  if (s(order[k]).length > max)
    warn(`${k} ${s(order[k]).length} karakter; ${max}'i geçmemesi iyi olur.`);

// ---------- Fotoğraflar ----------
const IMG = [".jpg", ".jpeg", ".png", ".heic", ".heif", ".webp"];
let list;
if (Array.isArray(order.photos)) {
  list = order.photos.map((p) => ({ file: s(p.file), caption: s(p.caption) }));
} else {
  const files = readdirSync(dir)
    .filter((f) => IMG.includes(extname(f).toLowerCase()))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const caps = existsSync(join(dir, "captions.txt"))
    ? readFileSync(join(dir, "captions.txt"), "utf8").split(/\r?\n/)
    : [];
  list = files.map((file, i) => ({ file, caption: s(caps[i]) }));
}
if (!list.length) fail("En az 1 fotoğraf gerekli.");
// MemorialVideo.tsx MAX_PHOTOS ile aynı; 25 fotoğrafta video ~2 dk, dosya 20 MB'ın altında kalır.
if (list.length > 25) fail(`${list.length} fotoğraf var; en fazla 25.`);
for (const p of list) {
  if (!existsSync(join(dir, p.file)))
    fail(`Fotoğraf bulunamadı: ${join(dir, p.file)}`);
  if (p.caption.length > 32)
    warn(`"${p.caption}" ${p.caption.length} karakter; 32'yi geçince küçülür.`);
}

const work = `public/memorial-video/orders/${id}`;
rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });
const photos = list.map((p, i) => {
  const file = `${String(i + 1).padStart(2, "0")}.jpg`;
  // macOS sips: HEIC/PNG/WebP -> JPEG, uzun kenar en fazla 2200 px.
  execFileSync(
    "sips",
    [
      "-s",
      "format",
      "jpeg",
      "-s",
      "formatOptions",
      "88",
      "-Z",
      "2200",
      join(dir, p.file),
      "--out",
      join(work, file),
    ],
    { stdio: "ignore" },
  );
  return {
    src: `memorial-video/orders/${id}/${file}`,
    w: 0,
    h: 0,
    caption: p.caption,
  };
});

// ---------- Müzik ----------
const music = order.music !== false;
const musicSrc = `memorial-video/orders/${id}/music.wav`;
if (music)
  execFileSync(
    "node",
    [
      "scripts/love-story-video/music.mjs",
      String(photos.length),
      join("public", musicSrc),
      "--hold=2",
      "--memorial",
    ],
    { stdio: "inherit" },
  );

const props = {
  name,
  dates: s(order.dates),
  tribute: s(order.tribute),
  intro: s(order.intro) || "Celebrating a beautiful life",
  title: s(order.title),
  headline: s(order.headline),
  message: s(order.message),
  closing:
    order.closing === undefined ? "with love always," : s(order.closing),
  signature,
  photos,
  theme,
  musicSrc: music ? musicSrc : "",
  music,
  musicVolume: 0.8,
};
mkdirSync("products/memorial-video/delivered", { recursive: true });
const propsFile = `products/memorial-video/delivered/${id}.props.json`;
writeFileSync(propsFile, JSON.stringify(props, null, 2));
const outFile = `products/memorial-video/delivered/${id}.mp4`;
// MemorialVideo.tsx memorialDuration ile aynı: 300 + (2 + n) * 105 + 300 kare
const seconds = (300 + (2 + photos.length) * 105 + 300) / 30;
console.log(
  `Anma · ${name} · ${theme} · ${photos.length} fotoğraf · ${seconds.toFixed(0)} sn`,
);
try {
  execFileSync(
    "npx",
    [
      "remotion",
      "render",
      "MemorialVideo",
      outFile,
      `--props=${propsFile}`,
      // Çok fotoğrafta dosya 20 MB teslim sınırını aşmasın diye biraz daha sıkıştır.
      `--crf=${photos.length > 18 ? 27 : photos.length > 10 ? 25 : 22}`,
      "--x264-preset=slow",
      "--log=error",
      ...passArgs,
    ],
    { stdio: "inherit" },
  );
} finally {
  rmSync(work, { recursive: true, force: true });
}
const mb = statSync(outFile).size / 1e6;
console.log(`Hazır: ${outFile} (${mb.toFixed(1)} MB)`);
if (mb > 19) warn("Dosya 19 MB'ı geçti; Etsy'de teslim sınırı 20 MB.");
