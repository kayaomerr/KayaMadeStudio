// Etsy siparişinden kişiye özel Airbnb Welcome Video üretir.
// Kullanım: npm run airbnb:order -- products/airbnb-welcome-video/orders/<sipariş>.json
// Çıktı:    products/airbnb-welcome-video/delivered/<orderId>.mp4
// "photo" alanı, sipariş JSON'unun bulunduğu klasöre göre okunur.
// JSON'dan sonraki ek argümanlar remotion render'a aynen geçer (ör. --browser-executable=...).
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";

const file = process.argv[2];
if (!file) {
  console.error("Kullanım: npm run airbnb:order -- products/airbnb-welcome-video/orders/<sipariş>.json");
  process.exit(1);
}
const order = JSON.parse(readFileSync(file, "utf8"));
const id = String(order.orderId || "order").replace(/[^\w-]/g, "_");

const COLORS = {
  terracotta: "#D9734E",
  sage: "#6F8F6A",
  "ocean blue": "#3E7CB1",
  charcoal: "#3F4448",
  blush: "#D98A9A",
};
const accent = (() => {
  const a = String(order.accent || "").trim();
  if (/^#[0-9a-f]{6}$/i.test(a)) return a;
  return COLORS[a.toLowerCase()] || COLORS.terracotta;
})();

const LABELS = JSON.parse(readFileSync("src/airbnb-welcome-video/labels.json", "utf8"));
const lang = String(order.language || "en").slice(0, 2).toLowerCase();
const labels = LABELS[lang] || LABELS.en;

// Kural metninden ikon tahmini.
const ICONS = [
  ["smoke", /smok|fum|rauch|sigara|vap/i],
  ["quiet", /quiet|noise|silen|ruhe|ses|sessiz|10 ?pm|22/i],
  ["pets", /pet|dog|cat|animal|mascot|tier|hayvan|köpek|kedi/i],
  ["party", /part|event|fiesta|fête|parti|davet/i],
  ["shoes", /shoe|zapat|chauss|schuh|ayakkab/i],
  ["guests", /guest|people|person|occupan|huésped|invité|gäste|kişi|misafir/i],
  ["trash", /trash|garbage|recycl|basura|müll|çöp/i],
];
const iconFor = (t) => (ICONS.find(([, re]) => re.test(t)) || ["house"])[0];
const rules = (order.rules || [])
  .filter(Boolean)
  .slice(0, 4)
  .map((r) => (typeof r === "string" ? { icon: iconFor(r), text: r } : r));

let heroPhoto = "";
if (order.photo) {
  const src = resolve(dirname(file), order.photo);
  if (!existsSync(src)) throw new Error(`Fotoğraf bulunamadı: ${src}`);
  mkdirSync("public/airbnb-welcome-video/orders", { recursive: true });
  heroPhoto = `airbnb-welcome-video/orders/${id}${extname(src).toLowerCase()}`;
  copyFileSync(src, join("public", heroPhoto));
}

const props = {
  propertyName: order.propertyName,
  city: order.city,
  hostName: order.hostName,
  heroPhoto,
  address: order.address,
  parking: order.parking,
  checkInTime: order.checkInTime,
  lockboxCode: String(order.lockboxCode || "").replace(/\D/g, "").slice(0, 6),
  keyNote: order.keyNote,
  wifiName: order.wifiName,
  wifiPassword: order.wifiPassword,
  rules,
  checkOutTime: order.checkOutTime,
  checkOutSteps: (order.checkOutSteps || []).filter(Boolean).slice(0, 4),
  hostPhone: order.hostPhone,
  accent,
  labels,
};
const missing = Object.entries(props).filter(([k, v]) => k !== "heroPhoto" && (v === undefined || v === ""));
if (missing.length) {
  console.warn(`Uyarı, boş alanlar: ${missing.map(([k]) => k).join(", ")}`);
  // Boş alanlar varsayılan örnek değerlerle dolmasın diye şemaya uygun boş metin bırakılır.
  for (const [k] of missing) props[k] = "";
}

const OUT = "products/airbnb-welcome-video/delivered";
mkdirSync(OUT, { recursive: true });
const propsFile = join(OUT, `${id}.props.json`);
writeFileSync(propsFile, JSON.stringify(props, null, 2));
const outFile = join(OUT, `${id}.mp4`);
execFileSync("npx", ["remotion", "render", "AirbnbCheckin", outFile, `--props=${propsFile}`, "--log=error", ...process.argv.slice(3)], {
  stdio: "inherit",
});
// Etsy teslimde dosya başına en fazla 20 MB kabul ediyor (ZIP dahil).
const mb = statSync(outFile).size / 1024 / 1024;
console.log(`Hazır: ${outFile} (${mb.toFixed(1)} MB)`);
if (mb > 18) console.warn("Uyarı: dosya Etsy'nin 20 MB sınırına yakın. Fotoğrafı küçültüp yeniden üret.");
