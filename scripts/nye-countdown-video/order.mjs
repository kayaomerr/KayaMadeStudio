// Etsy siparişinden kişiye özel yılbaşı geri sayım videosu üretir.
// Kullanım: npm run nye:order -- products/nye-countdown-video/orders/<sipariş>.json
// Çıktı:    products/nye-countdown-video/delivered/<orderId>.mp4
//
// Sipariş alanları (bkz. orders/example.json):
//   name       ekranda görünecek isim: "The Miller Family", "Kaya Café NYE Party"
//   theme      gold | silver | midnight
//   countdown  60 ya da 180 (alıcı "1 minute"/"3 minutes" yazabilir)
//   message    gece yarısından sonra (boşsa "Cheers to new beginnings")
//   year       varsayılan "2027"
//   music      true/false (varsayılan true)
// Müzik dosyaları yoksa önce: npm run nye:music
// JSON'dan sonraki ek argümanlar remotion render'a aynen geçer (ör. --browser-executable=...).
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";

const fail = (msg) => {
  console.error(`Hata: ${msg}`);
  process.exit(1);
};
const warn = (msg) => console.warn(`Uyarı: ${msg}`);
const file = process.argv[2];
if (!file)
  fail(
    "Kullanım: npm run nye:order -- products/nye-countdown-video/orders/<sipariş>.json",
  );
const order = JSON.parse(readFileSync(file, "utf8"));
const id = String(order.orderId || "order").replace(/[^\w-]/g, "_");
const s = (v) => String(v ?? "").trim();

const name = s(order.name);
if (!name) fail('name boş olamaz (ör. "The Miller Family").');
if (name.length > 40)
  warn(`name ${name.length} karakter; 40'ı geçmemesi iyi olur.`);

const THEMES = ["gold", "silver", "midnight"];
const t = s(order.theme).toLowerCase();
const theme = THEMES.includes(t) ? t : "gold";
if (t && !THEMES.includes(t))
  warn(
    `Bilinmeyen tema "${order.theme}", gold kullanıldı. Seçenekler: ${THEMES.join(", ")}`,
  );

const c = s(order.countdown).toLowerCase();
const countdown = /^(180|3)|3 ?min/.test(c) ? 180 : 60;

const message = s(order.message) || "Cheers to new beginnings";
if (message.length > 36)
  warn(`message ${message.length} karakter; 36'yı geçmemesi iyi olur.`);
const year = s(order.year) || "2027";

const music = order.music !== false;
if (music && !existsSync(`public/nye-countdown-video/nye-${countdown}.wav`))
  fail("Müzik dosyası yok. Önce: npm run nye:music");

const props = {
  countdown,
  theme,
  year,
  name,
  message,
  music,
  musicVolume: 0.9,
};
mkdirSync("products/nye-countdown-video/delivered", { recursive: true });
const propsFile = `products/nye-countdown-video/delivered/${id}.props.json`;
writeFileSync(propsFile, JSON.stringify(props, null, 2));
const outFile = `products/nye-countdown-video/delivered/${id}.mp4`;
console.log(`NyeCountdown · ${name} · ${theme} · ${countdown} sn`);
execFileSync(
  "npx",
  [
    "remotion",
    "render",
    "NyeCountdown",
    outFile,
    `--props=${propsFile}`,
    "--log=error",
    `--crf=${countdown === 180 ? 27 : 23}`,
    "--audio-bitrate=192k",
    "--x264-preset=slow",
    ...process.argv.slice(3),
  ],
  { stdio: "inherit" },
);
const mb = statSync(outFile).size / 1e6;
console.log(`Hazır: ${outFile} (${mb.toFixed(1)} MB)`);
if (mb > 19) warn("Dosya 19 MB'ı geçti; Etsy'de teslim sınırı 20 MB.");
