// Anında indirme Valentine / Galentine ilanları: 8 isimsiz MP4 ve Etsy görselleri.
// Kullanım: npm run valentine:instant -- [--browser-executable=...]
// Çıktı:
//   products/valentine-proposal-video/instant/downloads/<ad>.mp4   alıcıya giden dosyalar (gitignore'da)
//   products/valentine-proposal-video/instant/media/<tür>-<parça>.jpg   Etsy görselleri
// Videolar order.mjs ile, instant/orders/<ad>/order.json dosyalarından üretilir.
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, renameSync } from "node:fs";

const pass = process.argv.slice(2);
const root = "products/valentine-proposal-video";
const out = `${root}/instant/downloads`;
const media = `${root}/instant/media`;
mkdirSync(out, { recursive: true });
mkdirSync(media, { recursive: true });

for (const id of readdirSync(`${root}/instant/orders`).sort()) {
  execFileSync(
    "node",
    ["scripts/wedding-invitation-video/order.mjs", `${root}/instant/orders/${id}`, ...pass],
    { stdio: "inherit" },
  );
  renameSync(`${root}/delivered/${id}.mp4`, `${out}/${id}.mp4`);
}

for (const kind of ["valentine", "galentine"])
  for (const part of ["1cover", "2themes", "3how"])
    execFileSync(
      "npx",
      [
        "remotion",
        "still",
        `Instant-${kind}-${part}`,
        `${media}/${kind}-${part}.jpg`,
        "--image-format=jpeg",
        "--jpeg-quality=90",
        "--log=error",
        ...pass,
      ],
      { stdio: "inherit" },
    );
