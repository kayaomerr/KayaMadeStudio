// Etsy siparişinden kişiye özel düğün davetiyesi ya da "Save the Date" videosu üretir.
// Kullanım: npm run wedding:order -- products/wedding-invitation-video/orders/<sipariş-klasörü>
// Klasörde:
//   order.json   sipariş bilgileri (bkz. orders/example/order.json ve orders/example-std/order.json)
//   fotoğraflar  isteğe bağlı, 0-10 nişan fotoğrafı (jpg / png / heic / webp). Sıra: order.json'daki "photos"
//                listesi; yoksa dosya adı sırası. captions.txt varsa her satır sıradaki fotoğrafın notu.
// Çıktı: products/wedding-invitation-video/delivered/<orderId>.mp4
//
// order.json alanları:
//   orderId    Etsy sipariş numarası
//   kind       invitation | savethedate | proposal | valentine | groomsman | party | birthday
//              (varsayılan invitation; proposal = nedime daveti, party = yılbaşı partisi, birthday = doğum günü partisi)
//   names      "Emma & Jake"                                 (zorunlu; mühürde "E & J")
//   monogram   mühür harfleri                                (varsayılan isimlerden)
//   date       davetiye: "Saturday, June 12, 2027"; save the date: "06 · 12 · 2027" (zorunlu)
//   time       "at four o'clock in the afternoon"            (davetiye)
//   venue      "Villa Rosa"                                  (davetiye)
//   city       "Florence, Italy"
//   hosts      kartın üst satırı (varsayılan "Together with their families", davetiye)
//   request    isimlerin altındaki cümle (varsayılan "request the pleasure of your company…", davetiye)
//   intro      zarfın üstündeki yazı (varsayılan "You're invited" / "Mark your calendar")
//   closing    final kartı başlığı (varsayılan "We can't wait to celebrate with you" / "We hope you can join us")
//   details    final kartı satırları, ör. ["Dinner & dancing to follow", "Black tie optional"]
//              (save the date'te boşsa tam tarih ve şehir yazılmalı)
//   rsvp       "Kindly reply by May 1, 2027" (save the date'te varsayılan "Formal invitation to follow")
//   website    "emmaandjake.com"
//   theme      ivory | sage | blush | noir | midnight | rouge | forest | slate (varsayılan ivory; valentine: rouge, groomsman: midnight)
//   photos     isteğe bağlı: [{ "file": "01.jpg", "caption": "" }, ...]
//   music      true/false (varsayılan true)
// Nedime daveti (kind "proposal", bkz. orders/example-bridesmaid/order.json):
//   names      davet edilen kişi, ör. "Sophie"               (zorunlu; mühürde "S")
//   role       "Bridesmaid", "Maid of Honor", "Flower Girl"… (varsayılan Bridesmaid)
//   date, city isteğe bağlı, kartın altında "June 12, 2027 · Florence, Italy"
//   closing    final kartı başlığı (varsayılan "I can't say I do without you")
//   details    gelinin mesajı, 1-2 satır
//   signature  imza, ör. "Love, Emma"                        (zorunlu)
//   people     birden çok kişi için names/role yerine: [{ "name": "Sophie", "role": "Bridesmaid" }, ...]
//              Her kişiye ayrı video: delivered/<orderId>-<isim>.mp4
// "Will you be my Valentine?" (kind "valentine", bkz. products/valentine-proposal-video/orders/example):
//   nedime davetiyle aynı alanlar; role varsayılan "Valentine" ("Galentine" da olur), closing varsayılan
//   "Forever yours", theme varsayılan rouge. Çıktı products/valentine-proposal-video/delivered/ altına.
// "Will you be my Groomsman?" (kind "groomsman", bkz. products/groomsman-proposal-video/orders/example):
//   nedime davetiyle aynı alanlar; role varsayılan "Groomsman" ("Best Man", "Usher"…), theme varsayılan
//   midnight (forest ve slate da var). Çıktı products/groomsman-proposal-video/delivered/ altına.
// Yılbaşı partisi daveti (kind "party", bkz. products/nye-party-invitation/orders/example):
//   names      ev sahipleri, ör. "Emma & Jake" ya da "The Miller Family" (zorunlu; "&" yoksa mühürde "'27")
//   request    isimlerin altındaki satır (varsayılan "invite you to ring in the new year")
//   role       altın varakla etkinlik adı (varsayılan "New Year's Eve")
//   date, time, venue (yer adı), city (adres)             (date zorunlu)
//   closing    final kartı başlığı (varsayılan "Let's ring in <yeni yıl> together")
//   details    ör. ["Black & gold attire", "Champagne toast at midnight"]; rsvp ör. "RSVP to Emma by Dec 28"
//   fotoğraflar isteğe bağlı, en fazla 6; theme varsayılan noir. Müzik finalde "Auld Lang Syne" ve havai fişek.
//   Çıktı products/nye-party-invitation/delivered/ altına.
// Doğum günü partisi daveti (kind "birthday", bkz. products/birthday-party-invitation/orders/example):
//   names      doğum günü olan kişi, ör. "Emma"             (zorunlu)
//   age        yaş, ör. 30: mühürde "30", başlık "Emma's 30th Birthday" (isteğe bağlı)
//   role       altın varakla başlık (varsayılan yukarıdaki; ör. "Surprise Party for Emma")
//   hosts      kartın üst satırı (varsayılan "Join us to celebrate")
//   date, time, venue, city, details, rsvp: yılbaşı partisiyle aynı. closing varsayılan
//   "Can't wait to celebrate with you". Fotoğraf en fazla 6, theme varsayılan blush
//   (ivory, sage, noir, midnight da var). Müzik finalde "Happy Birthday"; video 3 sn uzar.
//   Çıktı products/birthday-party-invitation/delivered/ altına.
// JSON'dan sonraki ek argümanlar remotion render'a aynen geçer (ör. --browser-executable=...).
//
// Alıcı fotoğrafları ve bilgileri özel veridir: orders/ ve public/wedding-invitation-video/orders git'e girmez.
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
    "Kullanım: npm run wedding:order -- products/wedding-invitation-video/orders/<klasör> (içinde order.json olmalı)",
  );
const order = JSON.parse(readFileSync(join(dir, "order.json"), "utf8"));
// Nedime paketi: her kişi için bu scripti --person=i ile yeniden çalıştırır.
const personArg = process.argv.find((a) => a.startsWith("--person="));
const passArgs = process.argv.slice(3).filter((a) => a !== personArg);
if (Array.isArray(order.people) && !personArg) {
  order.people.forEach((_, i) =>
    execFileSync("node", [process.argv[1], dir, `--person=${i}`, ...passArgs], {
      stdio: "inherit",
    }),
  );
  process.exit(0);
}
let idBase = s(order.orderId || basename(resolve(dir)));
if (personArg) {
  const person = order.people[Number(personArg.slice(9))];
  order.names = person.name;
  order.role = person.role;
  idBase += `-${s(person.name)}`;
}
const id = idBase.replace(/[^\w-]/g, "_");

const kind = s(order.kind).toLowerCase() || "invitation";
if (
  ![
    "invitation",
    "savethedate",
    "proposal",
    "valentine",
    "groomsman",
    "party",
    "birthday",
  ].includes(kind)
)
  fail(
    `kind invitation, savethedate, proposal, valentine, groomsman, party ya da birthday olmalı (gelen: "${order.kind}")`,
  );
const bday = kind === "birthday";
const party = kind === "party" || bday; // ikisi de WeddingVideo'da kind "party"
const ordinal = (n) =>
  n +
  (n % 100 >= 11 && n % 100 <= 13
    ? "th"
    : ["th", "st", "nd", "rd"][n % 10] || "th");
const age = order.age === undefined || order.age === "" ? null : Number(order.age);
if (bday && age !== null && (!Number.isInteger(age) || age < 1 || age > 120))
  fail(`age 1-120 arası tam sayı olmalı (gelen: "${order.age}")`);
const invite = kind === "invitation";
// Yeni yıl: Temmuz'dan sonra gelecek yıl ("Let's ring in 2027 together").
const newYear = new Date().getFullYear() + (new Date().getMonth() >= 6 ? 1 : 0);
const valentine = kind === "valentine";
const groomsman = kind === "groomsman";
const proposal = kind === "proposal" || valentine || groomsman;
const product = bday
  ? "birthday-party-invitation"
  : party
  ? "nye-party-invitation"
  : valentine
  ? "valentine-proposal-video"
  : groomsman
    ? "groomsman-proposal-video"
    : "wedding-invitation-video";
const signature = s(order.signature);
if (proposal && !signature) fail('signature boş olamaz (ör. "Love, Emma").');
const names = s(order.names);
if (!names) fail('names boş olamaz (ör. "Emma & Jake").');
// Valentine'da tarih boşsa sıradaki 14 Şubat ("date": "-" yazılırsa tarih satırı çıkmaz).
const nextFeb14 = () => {
  const now = new Date();
  const y =
    now.getFullYear() + (now > new Date(now.getFullYear(), 1, 15) ? 1 : 0);
  return `February 14, ${y}`;
};
const date =
  s(order.date) === "-" ? "" : s(order.date) || (valentine ? nextFeb14() : "");
if (!date && !proposal) fail("date boş olamaz.");
const THEMES = [
  "ivory",
  "sage",
  "blush",
  "noir",
  "midnight",
  "rouge",
  "forest",
  "slate",
];
const theme =
  s(order.theme).toLowerCase() ||
  (valentine
    ? "rouge"
    : groomsman
      ? "midnight"
      : bday
        ? "blush"
        : party
          ? "noir"
          : "ivory");
if (!THEMES.includes(theme))
  fail(
    `theme şunlardan biri olmalı: ${THEMES.join(", ")} (gelen: "${order.theme}")`,
  );
const details = Array.isArray(order.details)
  ? order.details.map(s).filter(Boolean)
  : [];
if (details.length > 4)
  warn(`${details.length} ayrıntı satırı var; 4'ü geçince kart sıkışır.`);
for (const [k, max] of [
  ["names", 32],
  ["date", 32],
  ["time", 40],
  ["venue", 32],
  ["city", 32],
  ["rsvp", 36],
  ["website", 32],
  ["role", bday ? 34 : party ? 26 : 20],
  ["signature", 30],
])
  if (s(order[k]).length > max)
    warn(`${k} ${s(order[k]).length} karakter; ${max}'i geçmemesi iyi olur.`);
if (kind === "savethedate" && !details.length)
  warn("save the date: details boş; final kartına tam tarih ve şehir yaz.");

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
const maxPhotos = party ? 6 : 10;
if (list.length > maxPhotos)
  fail(`${list.length} fotoğraf var; en fazla ${maxPhotos}.`);
for (const p of list)
  if (!existsSync(join(dir, p.file)))
    fail(`Fotoğraf bulunamadı: ${join(dir, p.file)}`);

const work = `public/wedding-invitation-video/orders/${id}`;
rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });
const photos = list.map((p, i) => {
  const name = `${String(i + 1).padStart(2, "0")}.jpg`;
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
      join(work, name),
    ],
    { stdio: "ignore" },
  );
  return {
    src: `wedding-invitation-video/orders/${id}/${name}`,
    w: 0,
    h: 0,
    caption: p.caption,
  };
});

// ---------- Müzik ----------
const hold = kind === "savethedate" ? 1 : 2; // WeddingVideo.tsx holdFor ile aynı
const music = order.music !== false;
const musicSrc = `wedding-invitation-video/orders/${id}/music.wav`;
if (music)
  execFileSync(
    "node",
    [
      "scripts/love-story-video/music.mjs",
      String(photos.length),
      join("public", musicSrc),
      `--hold=${hold}`,
      ...(bday ? ["--birthday"] : party ? ["--newyear"] : []),
    ],
    { stdio: "inherit" },
  );

const props = {
  kind: proposal ? "proposal" : party ? "party" : kind,
  party: bday ? "birthday" : "newyear",
  names,
  monogram: s(order.monogram) || (bday && age !== null ? String(age) : ""),
  intro:
    s(order.intro) ||
    (invite || party
      ? "You're invited"
      : proposal
        ? "A little question for you"
        : "Mark your calendar"),
  hosts: invite
    ? (order.hosts ?? "Together with their families")
    : bday
      ? (order.hosts ?? "Join us to celebrate")
      : "",
  request: invite
    ? (order.request ??
      "request the pleasure of your company at the celebration of their marriage")
    : bday
      ? s(order.request)
      : party
        ? (order.request ?? "invite you to ring in the new year")
        : "",
  date,
  time: invite || party ? s(order.time) : "",
  venue: invite || party ? s(order.venue) : "",
  city: s(order.city),
  closing:
    s(order.closing) ||
    (invite
      ? "We can't wait to celebrate with you"
      : bday
        ? "Can't wait to celebrate with you"
        : party
        ? `Let's ring in ${newYear} together`
        : valentine
        ? "Forever yours"
        : proposal
          ? "I can't say I do without you"
          : "We hope you can join us"),
  details,
  rsvp:
    s(order.rsvp) ||
    (kind === "savethedate" ? "Formal invitation to follow" : ""),
  website: s(order.website),
  role: proposal
    ? s(order.role) ||
      (valentine ? "Valentine" : groomsman ? "Groomsman" : "Bridesmaid")
    : bday
      ? s(order.role) ||
        (age !== null
          ? `${names}'s ${ordinal(age)} Birthday`
          : `${names}'s Birthday`)
      : party
        ? s(order.role) || "New Year's Eve"
        : "",
  signature: proposal ? signature : "",
  photos,
  theme,
  musicSrc: music ? musicSrc : "",
  music,
  musicVolume: 0.8,
};
mkdirSync(`products/${product}/delivered`, { recursive: true });
const propsFile = `products/${product}/delivered/${id}.props.json`;
writeFileSync(propsFile, JSON.stringify(props, null, 2));
const outFile = `products/${product}/delivered/${id}.mp4`;
// WeddingVideo.tsx weddingDuration ile aynı (doğum gününde PARTY_TAIL 90 kare).
const seconds = (300 + (hold + photos.length) * 105 + 300 + (bday ? 90 : 0)) / 30;
console.log(
  `${bday ? "Doğum günü daveti" : party ? "Yılbaşı daveti" : invite ? "Davetiye" : valentine ? "Valentine" : groomsman ? "Sağdıç daveti" : proposal ? "Nedime daveti" : "Save the Date"} · ${names} · ${theme} · ${photos.length} fotoğraf · ${seconds.toFixed(0)} sn`,
);
try {
  execFileSync(
    "npx",
    [
      "remotion",
      "render",
      bday
        ? "BirthdayPartyInvitation"
        : party
        ? "NyePartyInvitation"
        : invite
        ? "WeddingInvitation"
        : valentine
          ? "ValentineProposal"
          : groomsman
            ? "GroomsmanProposal"
            : proposal
            ? "BridesmaidProposal"
            : "SaveTheDate",
      outFile,
      `--props=${propsFile}`,
      "--crf=22",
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
