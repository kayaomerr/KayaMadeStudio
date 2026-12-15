// Etsy siparişinden kişiye özel "Our Love Story" ya da "Our 2026 in Photos" (yıl özeti) videosu üretir.
// Kullanım: npm run love:order -- products/love-story-video/orders/<sipariş-klasörü>
// Klasörde:
//   order.json   sipariş bilgileri (bkz. orders/example/order.json)
//   fotoğraflar  jpg / jpeg / png / heic / webp. Sıra: order.json'daki "photos" listesi; yoksa dosya adı sırası
//                (01.jpg, 02.jpg ... diye adlandırmak en kolayı)
//   captions.txt isteğe bağlı: her satır sıradaki fotoğrafın notu (boş satır = notsuz)
// Çıktı: products/love-story-video/delivered/<orderId>.mp4
//
// order.json alanları:
//   orderId    Etsy sipariş numarası
//   names      "Emma & Jake"                         (kapak kartı, mühür ve başlık)
//   occasion   valentine | anniversary | birthday | love | newyear
//              newyear: yıl özeti. Varsayılanlar: tema midnight, "Our 2026 in Photos", "Happy New Year 2027",
//              finalde havai fişek ve "Auld Lang Syne". Fotoğraf notu boşsa ay adı yazmak alıcıya kalmış.
//   year       yıl özeti için yıl (varsayılan 2026)
//   since      "Since June 2019"                     (boş bırakılabilir)
//   message    final kartındaki mesaj (en fazla ~120 karakter)
//   signature  "Jake"                                (final kartının imzası)
//   theme      rouge | ivory | noir | midnight       (varsayılan rouge, yılbaşında midnight)
//   closing    imzanın üstündeki satır               (varsayılan "with all my love,", yılbaşında "with love,")
//   monogram   mühürdeki harfler                     (varsayılan isimlerden: "E & J", "The Miller Family" -> "M")
//   intro      zarfın üstündeki yazı                 (varsayılan "For you, my love")
//   title      kapak kartı başlığı                   (varsayılan "Our Love Story")
//   headline   final başlığı                         (varsayılan occasion'a göre, ör. "Happy Valentine's Day")
//   photos     isteğe bağlı: [{ "file": "01.jpg", "caption": "The summer we met" }, ...]
//   music      true/false (varsayılan true)
// JSON'dan sonraki ek argümanlar remotion render'a aynen geçer (ör. --browser-executable=...).
//
// Alıcı fotoğrafları özel veridir: orders/ ve public/love-story-video/orders git'e girmez. Render bitince
// public/ altındaki çalışma kopyaları silinir; asıl dosyaları teslimden ve revizyon süresinden sonra sil.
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
    "Kullanım: npm run love:order -- products/love-story-video/orders/<klasör> (içinde order.json olmalı)",
  );
const order = JSON.parse(readFileSync(join(dir, "order.json"), "utf8"));
const id = s(order.orderId || basename(resolve(dir))).replace(/[^\w-]/g, "_");

const names = s(order.names);
if (!names) fail('names boş olamaz (ör. "Emma & Jake").');
if (names.length > 30)
  warn(`names ${names.length} karakter; kapakta küçülecek, kontrol et.`);
const OCC = ["valentine", "anniversary", "birthday", "love", "newyear"];
const occasion = s(order.occasion).toLowerCase() || "valentine";
if (!OCC.includes(occasion))
  fail(
    `occasion şunlardan biri olmalı: ${OCC.join(", ")} (gelen: "${order.occasion}")`,
  );
const newyear = occasion === "newyear";
const year = Number(s(order.year) || 2026);
if (!Number.isInteger(year)) fail(`year sayı olmalı (gelen: "${order.year}")`);
const THEMES = ["rouge", "ivory", "noir", "midnight"];
const theme = s(order.theme).toLowerCase() || (newyear ? "midnight" : "rouge");
if (!THEMES.includes(theme))
  fail(
    `theme şunlardan biri olmalı: ${THEMES.join(", ")} (gelen: "${order.theme}")`,
  );
const message = s(order.message);
if (message.length > 130)
  warn(`message ${message.length} karakter; 130'u geçmemesi iyi olur.`);
const signature = s(order.signature);
if (signature.length > 24)
  warn(`signature ${signature.length} karakter; küçülecek.`);

// ---------- Fotoğraflar ----------
const IMG = [".jpg", ".jpeg", ".png", ".heic", ".heif", ".webp"];
let list;
if (Array.isArray(order.photos) && order.photos.length) {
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
if (list.length === 0) fail("Klasörde fotoğraf yok.");
if (list.length < 5)
  warn(`${list.length} fotoğraf var; video kısa olacak (en az 5 önerilir).`);
if (list.length > 25)
  fail(`${list.length} fotoğraf var; en fazla 25 (dosya 20 MB sınırını aşar).`);
for (const p of list) {
  if (!existsSync(join(dir, p.file)))
    fail(`Fotoğraf bulunamadı: ${join(dir, p.file)}`);
  if (p.caption.length > 34)
    warn(
      `"${p.caption}" ${p.caption.length} karakter; not küçülecek (34'e kadar ideal).`,
    );
}

const work = `public/love-story-video/orders/${id}`;
rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });
const photos = list.map((p, i) => {
  const name = `${String(i + 1).padStart(2, "0")}.jpg`;
  // macOS sips: HEIC/PNG/WebP -> JPEG, uzun kenar en fazla 2200 px (EXIF yönü korunur, tarayıcı uygular).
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
      join(work, name),
    ],
    {
      stdio: "ignore",
    },
  );
  return {
    src: `love-story-video/orders/${id}/${name}`,
    w: 0,
    h: 0,
    caption: p.caption,
  };
});

// ---------- Müzik ----------
const music = order.music !== false;
const musicSrc = `love-story-video/orders/${id}/music.wav`;
if (music)
  execFileSync(
    "node",
    [
      "scripts/love-story-video/music.mjs",
      String(photos.length),
      join("public", musicSrc),
      ...(newyear ? ["--newyear"] : []),
    ],
    { stdio: "inherit" },
  );

const props = {
  names,
  intro:
    s(order.intro) || (newyear ? "Our year, in photos" : "For you, my love"),
  title:
    s(order.title) || (newyear ? `Our ${year} in Photos` : "Our Love Story"),
  since: s(order.since) || (newyear ? "A year to remember" : ""),
  occasion,
  headline: s(order.headline) || (newyear ? `Happy New Year ${year + 1}` : ""),
  message,
  signature,
  closing: s(order.closing),
  monogram: s(order.monogram),
  photos,
  theme,
  musicSrc: music ? musicSrc : "",
  music,
  musicVolume: 0.8,
};
mkdirSync("products/love-story-video/delivered", { recursive: true });
const propsFile = `products/love-story-video/delivered/${id}.props.json`;
writeFileSync(propsFile, JSON.stringify(props, null, 2));
const outFile = `products/love-story-video/delivered/${id}.mp4`;
const seconds = (300 + photos.length * 105 + 300) / 30;
// Uzun videolarda dosya 20 MB'ı geçmesin diye sıkıştırma artar.
const crf = seconds <= 70 ? 22 : seconds <= 85 ? 24 : 26;
console.log(
  `LoveStory · ${names} · ${occasion} · ${theme} · ${photos.length} fotoğraf · ${seconds.toFixed(0)} sn`,
);
try {
  execFileSync(
    "npx",
    [
      "remotion",
      "render",
      "LoveStory",
      outFile,
      `--props=${propsFile}`,
      `--crf=${crf}`,
      "--x264-preset=slow",
      "--log=error",
      ...process.argv.slice(3),
    ],
    { stdio: "inherit" },
  );
} finally {
  rmSync(work, { recursive: true, force: true });
}
const mb = statSync(outFile).size / 1e6;
console.log(`Hazır: ${outFile} (${mb.toFixed(1)} MB)`);
if (mb > 19)
  warn(
    "Dosya 19 MB'ı geçti; Etsy'de teslim sınırı 20 MB. Fotoğraf sayısını azalt ya da crf'yi artır.",
  );
