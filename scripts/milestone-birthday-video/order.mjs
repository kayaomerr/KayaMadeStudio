// Etsy siparişinden kişiye özel yaş dönümü doğum günü videosu üretir.
// Kullanım: npm run birthday:order -- products/milestone-birthday-video/orders/<sipariş-klasörü>
// Klasörde:
//   order.json   sipariş bilgileri (bkz. orders/example/order.json)
//   fotoğraflar  1-15 fotoğraf (jpg / png / heic / webp), eskiden yeniye. Sıra: order.json'daki "photos"
//                listesi; yoksa dosya adı sırası. captions.txt varsa her satır sıradaki fotoğrafın notu.
// Çıktı: products/milestone-birthday-video/delivered/<orderId>.mp4
//
// order.json alanları:
//   orderId    Etsy sipariş numarası
//   name       "Margaret"                                    (zorunlu)
//   age        60                                            (zorunlu; mühürde ve kapakta büyük rakam)
//   since      kapak kartının altı, ör. "1966 — 2026" ya da "Born June 3, 1966" (isteğe bağlı)
//   intro      zarfın üstündeki yazı (varsayılan "A little celebration of you")
//   title      fotoğraflar sırasında üstteki satır (varsayılan "Celebrating 60 Years")
//   headline   final kartı başlığı (varsayılan "Happy 60th Birthday")
//   message    final kartındaki mesaj, 1-2 cümle
//   closing    imzanın üstündeki satır (varsayılan "with all our love,")
//   signature  imza, ör. "Your family"                       (zorunlu)
//   theme      ivory | blush | sage | noir | midnight        (varsayılan noir)
//   photos     [{ "file": "01.jpg", "caption": "1966 · Hello, world" }, ...]
//   music      true/false (varsayılan true)
// JSON'dan sonraki ek argümanlar remotion render'a aynen geçer (ör. --browser-executable=...).
//
// Alıcı fotoğrafları ve bilgileri özel veridir: orders/ ve public/milestone-birthday-video/orders git'e girmez.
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
    "Kullanım: npm run birthday:order -- products/milestone-birthday-video/orders/<klasör> (içinde order.json olmalı)",
  );
const order = JSON.parse(readFileSync(join(dir, "order.json"), "utf8"));
const passArgs = process.argv.slice(3);
const id = s(order.orderId || basename(resolve(dir))).replace(/[^\w-]/g, "_");

const name = s(order.name);
if (!name) fail('name boş olamaz (ör. "Margaret").');
const age = Number(order.age);
if (!Number.isInteger(age) || age < 1 || age > 120)
  fail(`age 1-120 arası tam sayı olmalı (gelen: "${order.age}")`);
const signature = s(order.signature);
if (!signature) fail('signature boş olamaz (ör. "Your family").');
const THEMES = ["ivory", "blush", "sage", "noir", "midnight"];
const theme = s(order.theme).toLowerCase() || "noir";
if (!THEMES.includes(theme))
  fail(
    `theme şunlardan biri olmalı: ${THEMES.join(", ")} (gelen: "${order.theme}")`,
  );
for (const [k, max] of [
  ["name", 24],
  ["since", 28],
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
if (list.length > 15) fail(`${list.length} fotoğraf var; en fazla 15.`);
for (const p of list) {
  if (!existsSync(join(dir, p.file)))
    fail(`Fotoğraf bulunamadı: ${join(dir, p.file)}`);
  if (p.caption.length > 32)
    warn(`"${p.caption}" ${p.caption.length} karakter; 32'yi geçince küçülür.`);
}

const work = `public/milestone-birthday-video/orders/${id}`;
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
    src: `milestone-birthday-video/orders/${id}/${file}`,
    w: 0,
    h: 0,
    caption: p.caption,
  };
});

// ---------- Müzik ----------
const music = order.music !== false;
const musicSrc = `milestone-birthday-video/orders/${id}/music.wav`;
if (music)
  execFileSync(
    "node",
    [
      "scripts/love-story-video/music.mjs",
      String(photos.length),
      join("public", musicSrc),
      "--hold=1",
      "--birthday",
    ],
    { stdio: "inherit" },
  );

const props = {
  name,
  age,
  intro: s(order.intro) || "A little celebration of you",
  since: s(order.since),
  title: s(order.title),
  headline: s(order.headline),
  message: s(order.message),
  closing:
    order.closing === undefined ? "with all our love," : s(order.closing),
  signature,
  photos,
  theme,
  musicSrc: music ? musicSrc : "",
  music,
  musicVolume: 0.8,
};
mkdirSync("products/milestone-birthday-video/delivered", { recursive: true });
const propsFile = `products/milestone-birthday-video/delivered/${id}.props.json`;
writeFileSync(propsFile, JSON.stringify(props, null, 2));
const outFile = `products/milestone-birthday-video/delivered/${id}.mp4`;
// BirthdayVideo.tsx birthdayDuration ile aynı: 300 + (1 + n) * 105 + 300 + 90 kare
const seconds = (300 + (1 + photos.length) * 105 + 390) / 30;
console.log(
  `Doğum günü · ${name} · ${age} · ${theme} · ${photos.length} fotoğraf · ${seconds.toFixed(0)} sn`,
);
try {
  execFileSync(
    "npx",
    [
      "remotion",
      "render",
      "MilestoneBirthday",
      outFile,
      `--props=${propsFile}`,
      // Çok fotoğrafta dosya 20 MB teslim sınırını aşmasın diye biraz daha sıkıştır.
      `--crf=${photos.length > 10 ? 25 : 22}`,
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
