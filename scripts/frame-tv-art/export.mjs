// Frame TV sanatı: teslim dosyalarını (4K JPG) ve Etsy ilan görsellerini üretir.
// Kullanım: npm run frame:export -- [set...] [--browser-executable=...]
//   set: winter | boho | love | spring | coastal | moody (boşsa hepsi)
// Çıktı:
//   products/frame-tv-art/files/<set>/<NN>-<ad>.jpg   alıcıya giden 3840x2160 dosyalar
//   products/frame-tv-art/listing/media/<set>/...     Etsy görselleri (2000x1500)
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";

const SETS = {
  winter: [
    ["winter-dawn", "winter-dawn"],
    ["winter-forest", "misty-pines"],
    ["winter-lake", "frozen-lake"],
    ["winter-birch", "birch-grove"],
  ],
  boho: [
    ["boho-arches", "terracotta-rainbow"],
    ["boho-hills", "desert-sun"],
    ["boho-shapes", "organic-shapes"],
    ["boho-line", "arch-and-sun"],
  ],
  love: [
    ["love-arches", "rainbow-of-love"],
    ["love-hills", "heart-sunset"],
    ["love-blooms", "heart-blooms"],
    ["love-scatter", "little-hearts"],
  ],
  spring: [
    ["spring-tulips", "tulip-field"],
    ["spring-meadow", "wildflower-meadow"],
    ["spring-vase", "spring-bouquet"],
    ["spring-blossom", "cherry-blossom"],
  ],
  coastal: [
    ["coastal-sunrise", "calm-sea"],
    ["coastal-dunes", "sand-dunes"],
    ["coastal-sail", "little-sailboat"],
    ["coastal-waves", "ocean-waves"],
  ],
  moody: [
    ["moody-moon", "moonlit-lake"],
    ["moody-peaks", "night-mountains"],
    ["moody-leaves", "dark-botanical"],
    ["moody-forest", "dark-forest"],
  ],
};
const args = process.argv.slice(2);
const extra = args.filter((a) => a.startsWith("--"));
const pick = args.filter((a) => !a.startsWith("--"));
for (const s of pick)
  if (!SETS[s]) {
    console.error(`Bilinmeyen set "${s}". Seçenekler: ${Object.keys(SETS).join(", ")}`);
    process.exit(1);
  }
const still = (id, out, opts = []) =>
  execFileSync(
    "npx",
    ["remotion", "still", id, out, "--image-format=jpeg", "--log=error", ...opts, ...extra],
    { stdio: "inherit" },
  );

for (const set of pick.length ? pick : Object.keys(SETS)) {
  const files = `products/frame-tv-art/files/${set}`;
  const media = `products/frame-tv-art/listing/media/${set}`;
  mkdirSync(files, { recursive: true });
  mkdirSync(media, { recursive: true });
  SETS[set].forEach(([id, name], i) => {
    const out = `${files}/${String(i + 1).padStart(2, "0")}-${name}-4k.jpg`;
    still(`FrameArt-${id}`, out, ["--jpeg-quality=92"]);
    console.log("Teslim:", out);
  });
  for (const part of ["1cover", "2set", "3room"]) {
    still(`FrameEtsy-${set}-${part}`, `${media}/frame-${set}-${part}.jpg`, ["--jpeg-quality=90"]);
  }
  still("FrameEtsy-howto", `${media}/frame-${set}-4howto.jpg`, ["--jpeg-quality=90"]);
  console.log("Etsy görselleri:", media);
}
