// Etsy siparişinden kişiye özel TV menü videosu üretir.
// Kullanım: npm run menu:order -- products/restaurant-menu-video/orders/<sipariş>.json
// Çıktı:    products/restaurant-menu-video/delivered/<orderId>.mp4
//
// Sipariş JSON'u işletme bilgilerini, "menu" alanı ise alıcının menüsünü düz metin olarak tutan
// dosyayı gösterir (JSON'un klasörüne göre). Logo ve fotoğraf yolları da o klasöre göredir.
// Menü metni biçimi (bkz. orders/example-menu.txt):
//   ## Coffee | photo: cappuccino.jpg          -> yeni ekran (en fazla 3), fotoğraf isteğe bağlı
//   * Most loved | House Cappuccino | Silky foam | 4.25   -> öne çıkan ürün (etiket | ad | açıklama | fiyat)
//   Espresso | Double shot | 3.00                -> ürün (ad | açıklama | fiyat), açıklama isteğe bağlı
//   Cold Brew (New) | 4.75                       -> parantez içi kısa etiket
// JSON'dan sonraki ek argümanlar remotion render'a aynen geçer (ör. --browser-executable=...).
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";

const fail = (msg) => {
  console.error(`Hata: ${msg}`);
  process.exit(1);
};
const file = process.argv[2];
if (!file) fail("Kullanım: npm run menu:order -- products/restaurant-menu-video/orders/<sipariş>.json");
const dir = dirname(file);
const order = JSON.parse(readFileSync(file, "utf8"));
const id = String(order.orderId || "order").replace(/[^\w-]/g, "_");

const COLORS = {
  gold: "#D9A066",
  sage: "#8FAE88",
  terracotta: "#D9734E",
  rose: "#D99A9A",
  cream: "#E8DCC4",
};
const accent = (() => {
  const a = String(order.accent || "").trim();
  if (/^#[0-9a-f]{6}$/i.test(a)) return a;
  return COLORS[a.toLowerCase()] || COLORS.gold;
})();
const currency = String(order.currency || "$").trim();
// € ve ₺ gibi semboller çoğu ülkede fiyattan sonra yazılır; siparişte açıkça verilirse o geçerli.
const currencyAfter =
  typeof order.currencyAfter === "boolean" ? order.currencyAfter : /^(€|₺|kr|zł|Kč|CHF|Ft|lei)$/i.test(currency);

// Alıcının yazdığı fiyattan para birimi sembolünü at: "$4.50" -> "4.50", "4,50 €" -> "4,50".
const cleanPrice = (s) => s.replace(/[^\d.,]/g, "").replace(/^[.,]+|[.,]+$/g, "");

const ICONS = [
  ["tea", /tea|çay|thé|tee|chai|matcha/i],
  ["glass", /cold|iced|ice|juice|smoothie|lemonade|drink|soğuk|buzlu|içecek|getränk|bebida|boisson/i],
  ["cup", /coffee|kahve|café|kaffee|espresso|hot/i],
  ["cake", /cake|dessert|sweet|tatlı|pasta|kuchen|torte|gâteau|postre/i],
  ["croissant", /bakery|pastr|croissant|fırın|börek|bäckerei|backwaren|viennoiserie|boulangerie/i],
  ["toast", /toast|breakfast|kahvaltı|sandwich|food|brunch|frühstück|yemek/i],
];
const iconFor = (t) => (ICONS.find(([, re]) => re.test(t)) || ["cup"])[0];

const copyAsset = (rel, name) => {
  const src = resolve(dir, rel);
  if (!existsSync(src)) fail(`Dosya bulunamadı: ${src}`);
  mkdirSync("public/restaurant-menu-video/orders", { recursive: true });
  const out = `restaurant-menu-video/orders/${id}-${name}${extname(src).toLowerCase()}`;
  copyFileSync(src, join("public", out));
  return out;
};

// ---- Menü metnini ekranlara çevir ----
if (!order.menu) fail('Siparişte "menu" alanı yok (menü metni dosyasının yolu).');
const text = readFileSync(resolve(dir, order.menu), "utf8");
const screens = [];
for (const [no, raw] of text.split(/\r?\n/).entries()) {
  const line = raw.trim();
  if (!line || line.startsWith("//")) continue;
  const where = `menü satırı ${no + 1}`;
  if (line.startsWith("##")) {
    const [title, ...opts] = line.slice(2).split("|").map((s) => s.trim());
    const sc = { title, icon: iconFor(title), photo: "", featured: null, items: [] };
    for (const o of opts) {
      const m = o.match(/^(photo|icon)\s*:\s*(.+)$/i);
      if (!m) fail(`${where}: "${o}" anlaşılamadı (photo: ... ya da icon: ... olmalı)`);
      if (m[1].toLowerCase() === "photo") sc.photo = copyAsset(m[2], `screen${screens.length + 1}`);
      else sc.icon = m[2].toLowerCase();
    }
    screens.push(sc);
    continue;
  }
  const sc = screens.at(-1);
  if (!sc) fail(`${where}: ilk ürün satırından önce "## Bölüm adı" satırı olmalı`);
  if (line.startsWith("*")) {
    const parts = line.slice(1).split("|").map((s) => s.trim());
    if (parts.length !== 4) fail(`${where}: öne çıkan ürün "* etiket | ad | açıklama | fiyat" biçiminde olmalı`);
    sc.featured = { label: parts[0], name: parts[1], desc: parts[2], price: cleanPrice(parts[3]) };
    continue;
  }
  const parts = line.split("|").map((s) => s.trim());
  if (parts.length < 2 || parts.length > 3) fail(`${where}: ürün "ad | açıklama | fiyat" ya da "ad | fiyat" olmalı`);
  const price = cleanPrice(parts.at(-1));
  if (!price) fail(`${where}: fiyat bulunamadı ("${parts.at(-1)}")`);
  const m = parts[0].match(/^(.*?)\s*\(([^)]{1,14})\)$/);
  const item = { name: m ? m[1] : parts[0], price };
  if (m) item.tag = m[2];
  if (parts.length === 3 && parts[1]) item.desc = parts[1];
  sc.items.push(item);
}
if (!screens.length) fail("Menüde hiç bölüm yok.");
if (screens.length > 3) fail(`Menüde ${screens.length} bölüm var, en fazla 3 olabilir. Bölümleri birleştir.`);
for (const sc of screens) {
  if (!sc.items.length) fail(`"${sc.title}" bölümünde ürün yok.`);
  if (sc.items.length > 8) fail(`"${sc.title}" bölümünde ${sc.items.length} ürün var, ekran başına en fazla 8.`);
  if (!ICONS.some(([k]) => k === sc.icon)) fail(`"${sc.title}": bilinmeyen çizim "${sc.icon}"`);
  // Öne çıkan ürün yazılmadıysa bölümün ilk ürünü kullanılır.
  sc.featured ??= {
    label: order.featuredLabel || "Most loved",
    name: sc.items[0].name,
    desc: sc.items[0].desc || "",
    price: sc.items[0].price,
  };
}

const props = {
  businessName: String(order.businessName || "").trim(),
  tagline: String(order.tagline || "").trim(),
  logo: order.logo ? copyAsset(order.logo, "logo") : "",
  accent,
  currency,
  currencyAfter,
  note: String(order.note || "").trim(),
  priceLabel: String(order.priceLabel ?? "Only").trim(),
  screens,
};
if (!props.businessName && !props.logo) fail("İşletme adı ya da logo gerekli.");

const OUT = "products/restaurant-menu-video/delivered";
mkdirSync(OUT, { recursive: true });
const propsFile = join(OUT, `${id}.props.json`);
writeFileSync(propsFile, JSON.stringify(props, null, 2));
const outFile = join(OUT, `${id}.mp4`);
console.log(`${screens.length} ekran, ${screens.reduce((n, s) => n + s.items.length, 0)} ürün. Video üretiliyor...`);
execFileSync("npx", ["remotion", "render", "CafeMenu", outFile, `--props=${propsFile}`, "--log=error", ...process.argv.slice(3)], {
  stdio: "inherit",
});
// Etsy teslimde dosya başına en fazla 20 MB kabul ediyor.
const mb = statSync(outFile).size / 1024 / 1024;
console.log(`Hazır: ${outFile} (${mb.toFixed(1)} MB, ${screens.length * 8} sn döngü)`);
if (mb > 18) console.warn("Uyarı: dosya Etsy'nin 20 MB sınırına yakın. Fotoğrafları küçültüp yeniden üret.");
