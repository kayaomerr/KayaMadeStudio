// Etsy siparişinden kişiye özel bebek duyurusu / cinsiyet açıklama videosu üretir.
// Kullanım: npm run baby:order -- products/baby-announcement-video/orders/<sipariş>.json
// Çıktı:    products/baby-announcement-video/delivered/<orderId>.mp4
//
// Sipariş alanları (bkz. orders/example.json):
//   type      "announcement" | "reveal"
//   gender    "girl" | "boy"                (yalnızca reveal; alıcı "boy"/"girl"/"erkek"/"kız" yazabilir)
//   babyName  "Baby Miller" ya da bebeğin adı
//   parents   "Emma & Jake"
//   dueDate   "May 2027"
//   headline  duyurunun ilk cümlesi (boşsa "Something little is on the way")
//   photo     ultrason fotoğrafı, JSON'un klasörüne göre (boşsa çizim)
//   sibling   isteğe bağlı: "Promoted to big sister: Lily"
//   theme     ivory | sage | blush | midnight   (premium zarf tasarımı)
//   style     isteğe bağlı "pastel": eski bulutlu tasarım (temalar: sage | blush | sky | cream | lavender)
//   music     true/false (varsayılan true)
// JSON'dan sonraki ek argümanlar remotion render'a aynen geçer (ör. --browser-executable=...).
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";

const fail = (msg) => {
  console.error(`Hata: ${msg}`);
  process.exit(1);
};
const warn = (msg) => console.warn(`Uyarı: ${msg}`);
const file = process.argv[2];
if (!file) fail("Kullanım: npm run baby:order -- products/baby-announcement-video/orders/<sipariş>.json");
const dir = dirname(file);
const order = JSON.parse(readFileSync(file, "utf8"));
const id = String(order.orderId || "order").replace(/[^\w-]/g, "_");
const s = (v) => String(v ?? "").trim();

const type = /reveal|gender|cinsiyet/i.test(s(order.type)) ? "reveal" : "announcement";
let gender = "girl";
if (type === "reveal") {
  const g = s(order.gender).toLowerCase();
  if (/^(boy|erkek|male|m)$/.test(g)) gender = "boy";
  else if (/^(girl|kız|kiz|female|f)$/.test(g)) gender = "girl";
  else fail(`gender "boy" ya da "girl" olmalı (gelen: "${order.gender ?? ""}"). Açıklama videosunda cinsiyet şart.`);
}

const babyName = s(order.babyName);
const parents = s(order.parents);
const dueDate = s(order.dueDate);
if (!babyName) fail("babyName boş olamaz (ör. \"Baby Miller\").");
if (!parents) fail("parents boş olamaz (ör. \"Emma & Jake\").");
if (!dueDate) fail("dueDate boş olamaz (ör. \"May 2027\").");
const lim = (name, v, max) => v.length > max && warn(`${name} ${v.length} karakter (${max} üstü): yazı küçülecek, videoyu kontrol et.`);
lim("babyName", babyName, 22);
lim("parents", parents, 34);
lim("dueDate", dueDate, 18);

const headline = s(order.headline) || "Something little is on the way";
if (headline.length > 48) warn(`headline ${headline.length} karakter; 48'i geçmemesi iyi olur.`);
const sibling = s(order.sibling);
if (sibling.length > 40) warn(`sibling ${sibling.length} karakter; 40'ı geçmemesi iyi olur.`);

const pastel = s(order.style).toLowerCase() === "pastel";
const THEMES = pastel ? ["sage", "blush", "sky", "cream", "lavender"] : ["ivory", "sage", "blush", "midnight"];
const t = s(order.theme).toLowerCase();
const fallback = pastel ? (type === "reveal" ? "cream" : "sage") : type === "reveal" ? "ivory" : "sage";
const palette = THEMES.includes(t) ? t : fallback;
if (t && !THEMES.includes(t)) warn(`Bilinmeyen tema "${order.theme}", ${palette} kullanıldı. Seçenekler: ${THEMES.join(", ")}`);

let photo = "";
if (s(order.photo)) {
  const src = resolve(dir, s(order.photo));
  if (!existsSync(src)) fail(`Fotoğraf bulunamadı: ${src}`);
  const ext = extname(src).toLowerCase();
  if (![".jpg", ".jpeg", ".png", ".webp"].includes(ext)) fail(`Fotoğraf jpg/png/webp olmalı: ${src}`);
  mkdirSync("public/baby-announcement-video/orders", { recursive: true });
  photo = `baby-announcement-video/orders/${id}-photo${ext}`;
  copyFileSync(src, join("public", photo));
}

const props = {
  mode: type,
  gender,
  babyName,
  parents,
  dueDate,
  headline,
  photo,
  sibling,
  ...(pastel ? { palette } : { theme: palette }),
  music: order.music !== false,
  musicVolume: pastel ? 0.7 : 0.75,
};
mkdirSync("products/baby-announcement-video/delivered", { recursive: true });
const propsFile = `products/baby-announcement-video/delivered/${id}.props.json`;
writeFileSync(propsFile, JSON.stringify(props, null, 2));
const outFile = `products/baby-announcement-video/delivered/${id}.mp4`;
const comp = pastel
  ? type === "reveal"
    ? "GenderReveal"
    : "BabyAnnouncement"
  : type === "reveal"
    ? "LuxeReveal"
    : "LuxeAnnouncement";
console.log(`${comp} · ${babyName} · ${type === "reveal" ? gender + " · " : ""}${palette}${photo ? " · fotoğraflı" : ""}`);
execFileSync("npx", ["remotion", "render", comp, outFile, `--props=${propsFile}`, "--log=error", ...process.argv.slice(3)], {
  stdio: "inherit",
});
const mb = statSync(outFile).size / 1e6;
console.log(`Hazır: ${outFile} (${mb.toFixed(1)} MB)`);
if (mb > 18) warn("Dosya 18 MB'ı geçti; Etsy'de teslim sınırı 20 MB.");
