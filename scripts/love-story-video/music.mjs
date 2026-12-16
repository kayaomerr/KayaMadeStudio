// "Our Love Story" müziği: F majörde romantik piyano ve yaylılar. Süre fotoğraf sayısına göre uzar.
//   0-10 sn     giriş: arpej, mühür çıtırtısı (2,8 sn), kâğıt sesi, kapak kartı yazılırken çan ve akor (7,2 sn)
//   10 sn+      her fotoğraf bir ölçü (3,5 sn): F - C/E - Dm - Bb - F/A - Gm - Bb - C döngüsü, melodi,
//               baskı masaya düşerken kâğıt hışırtısı ve 2. vuruşta (iniş) yumuşak bas
//   final       ters zil, final kartı yazılırken büyük F akoru ve çanlar, Bb - C - F kapanış
// Zamanlar src/love-story-video/LoveStoryVideo.tsx içindeki T ile aynıdır.
//   --newyear   yıl özeti: finalde kapanış yerine "Auld Lang Syne" (geleneksel, kamu malı) ilk dizesi
//               ve videodaki havai fişeklerle aynı anda patlamalar
//   --hold=k    fotoğraflardan önce k ölçü kart bekler (düğün davetiyesi): aynı müzik, baskı sesleri olmadan
//   --birthday  yaş dönümü videosu: finalde "Happy Birthday" melodisi (1893, kamu malı); müzik 3 sn uzar
//               (src/milestone-birthday-video/BirthdayVideo.tsx içindeki TAIL)
//   --memorial  anma videosu: aynı ezgi daha sakin; seyrek arpej, oktav sıçraması yok, timpani yok,
//               çanlar yumuşak, sessizce kapanan final
// Kullanım: node scripts/love-story-video/music.mjs <fotoğraf sayısı> [çıktı.wav] [--newyear] [--birthday] [--memorial] [--hold=k]
//   varsayılan çıktı public/love-story-video/love-<n>.wav (yılbaşında year-<n>.wav)
import { make } from "../lib/synth.mjs";

const T = { crack: 84, write: 216, intro: 300, ph: 105, land: 26, fin: 300 };
const FR = (f) => f / 30;
const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const NEWYEAR = process.argv.includes("--newyear");
const BIRTHDAY = process.argv.includes("--birthday");
const MEMORIAL = process.argv.includes("--memorial");
const CHIME = MEMORIAL ? 0.45 : 1; // anma videosunda çanlar daha kısık
const HOLD = Number(
  (process.argv.find((a) => a.startsWith("--hold=")) || "--hold=0").slice(7),
);
const n = Number(args[0]);
if (
  !Number.isInteger(n) ||
  n < 0 ||
  n > 40 ||
  !Number.isInteger(HOLD) ||
  HOLD < 0 ||
  n + HOLD < 1
) {
  console.error(
    "Kullanım: node scripts/love-story-video/music.mjs <fotoğraf sayısı 0-40> [çıktı.wav] [--newyear] [--birthday] [--memorial] [--hold=k]",
  );
  process.exit(1);
}
const out =
  args[1] || `public/love-story-video/${NEWYEAR ? "year" : "love"}-${n}.wav`;
const fin = FR(T.intro + (HOLD + n) * T.ph);
const total = fin + FR(T.fin) + (BIRTHDAY ? 3 : 0);
const m = make(total);
const BEAT = FR(T.ph) / 4; // 0,875 sn

const arp = (t0, notes, step, count, amp, pan = 0.3) => {
  for (let k = 0; k < count; k++) {
    const idx = k % (notes.length * 2 - 2);
    const note =
      idx < notes.length ? notes[idx] : notes[notes.length * 2 - 2 - idx];
    m.piano(
      t0 + k * step,
      note,
      amp * (k % 4 === 0 ? 1 : 0.72),
      k % 2 ? pan : -pan,
    );
  }
};

const CH = {
  F: { bass: 41, arp: [53, 60, 65, 69], pad: [53, 57, 60, 65] },
  CE: { bass: 40, arp: [52, 60, 64, 67], pad: [52, 55, 60, 64] },
  Dm: { bass: 38, arp: [50, 57, 62, 65], pad: [50, 53, 57, 62] },
  Bb: { bass: 46, arp: [53, 58, 62, 65], pad: [46, 53, 58, 62] },
  FA: { bass: 45, arp: [53, 60, 65, 69], pad: [45, 53, 57, 60] },
  Gm: { bass: 43, arp: [50, 55, 58, 62], pad: [43, 50, 55, 58] },
  C: { bass: 36, arp: [52, 55, 60, 64], pad: [48, 52, 55, 60] },
};
const PROG = ["F", "CE", "Dm", "Bb", "FA", "Gm", "Bb", "C"];
// [vuruş, nota, süre(vuruş)]
const MELODY = [
  [
    [0, 69, 2],
    [2, 72, 1],
    [3, 77, 1],
  ],
  [
    [0, 76, 3],
    [3, 74, 1],
  ],
  [
    [0, 74, 1.5],
    [1.5, 72, 0.5],
    [2, 69, 2],
  ],
  [
    [0, 70, 1],
    [1, 74, 1],
    [2, 77, 2],
  ],
  [
    [0, 77, 2],
    [2, 76, 1],
    [3, 72, 1],
  ],
  [
    [0, 74, 2],
    [2, 70, 1],
    [3, 67, 1],
  ],
  [
    [0, 69, 1],
    [1, 70, 1],
    [2, 74, 2],
  ],
  [[0, 72, 3]],
];

// ---------- Giriş ----------
m.strings(0.2, [41, 53, 60], 2.6, 0.06, 1.2, 1.0);
arp(0.1, [53, 60, 64, 69], 0.4375, 6, 0.055);
m.crack(FR(T.crack), 0.5);
m.paper(FR(T.crack + 4), 1.0, 0.45);
m.paper(FR(114), 1.6, 0.3);
arp(3.0, CH.Dm.arp, 0.4375, 5, 0.045);
arp(5.1, CH.Bb.arp, 0.4375, 5, 0.045);
m.strings(3.0, [38, 50, 57], 2.1, 0.07, 0.8, 0.6);
m.strings(5.1, [34, 46, 53, 58], 2.1, 0.08, 0.6, 0.5, 1.5);
m.swell(FR(T.write), 1.4, 0.07);
const W0 = FR(T.write);
[41, 53, 60, 65, 69, 72].forEach((note, k) =>
  m.piano(W0 + k * 0.03, note, 0.07, (k - 3) * 0.1, 4),
);
[77, 81, 84, 89, 93].forEach((note, k) =>
  m.chime(W0 + 0.05 + k * 0.07, note, 0.04 * CHIME, (k - 2) * 0.15),
);
m.strings(W0, [41, 53, 60, 65, 69], FR(T.intro) - W0 + 0.4, 0.1, 0.15, 1.2);
[
  [0, 72],
  [0.875, 74],
  [1.75, 76],
].forEach(([dt, note]) => m.piano(W0 + 0.9 + dt, note, 0.05, 0.12));

// ---------- Fotoğraflar ----------
for (let i = 0; i < HOLD + n; i++) {
  const t0 = FR(T.intro + i * T.ph);
  const print = i >= HOLD; // bu ölçüde bir baskı masaya düşüyor
  const ch = CH[PROG[i % 8]];
  const cycle = Math.floor(i / 8);
  m.piano(t0, ch.bass, 0.09, 0, 3.4);
  if (print) {
    m.piano(t0 + BEAT, ch.bass + 12, 0.05, -0.1, 2.4); // baskı masaya iner
    m.paper(t0 + 0.25, 0.7, 0.16);
  }
  if (MEMORIAL) arp(t0 + 0.02, ch.arp, BEAT, 4, 0.044);
  else arp(t0 + 0.02, ch.arp, BEAT / 2, 8, cycle === 0 ? 0.056 : 0.048);
  if (i >= 2 || cycle > 0)
    m.strings(
      t0,
      ch.pad,
      FR(T.ph),
      0.08 + Math.min(0.04, cycle * 0.02),
      0.7,
      0.7,
    );
  const up = !MEMORIAL && cycle % 2 === 1 ? 12 : 0;
  MELODY[i % 8].forEach(([b, note, len]) => {
    m.piano(
      t0 + b * BEAT + 0.01,
      note + up,
      MEMORIAL ? 0.072 : 0.09,
      0.12,
      Math.max(1.5, len * BEAT + 1),
    );
    if (cycle >= 1)
      m.strings(t0 + b * BEAT, [note], len * BEAT, 0.05, 0.2, 0.4);
  });
}

// ---------- Final ----------
const F0 = fin;
const write = F0 + FR(40);
m.swell(write, 1.6, 0.09);
m.paper(F0 + 0.3, 1.1, 0.3);
if (!MEMORIAL) m.timpani(F0 + FR(46), 29, 0.16);
[29, 41, 53, 60, 65, 69, 72, 77].forEach((note, k) =>
  m.piano(write + k * 0.015, note, 0.075, (k - 4) * 0.08, 4.5),
);
[77, 81, 84, 89, 93, 96].forEach((note, k) =>
  m.chime(write + 0.05 + k * 0.06, note, 0.05 * CHIME, (k - 2.5) * 0.15),
);
m.strings(write, [41, 53, 60, 65, 69, 77], NEWYEAR ? 1.6 : 3.2, 0.12, 0.1, 1.8);
if (NEWYEAR) newYearFinale();
else if (BIRTHDAY) birthdayFinale();
else loveFinale();
m.write(out);
console.log(
  `${n} fotoğraf, ${total.toFixed(1)} sn${NEWYEAR ? ", yılbaşı" : BIRTHDAY ? ", doğum günü" : MEMORIAL ? ", anma" : ""}`,
);

function newYearFinale() {
  // Havai fişekler: LoveStoryVideo.tsx içindeki BURSTS ile aynı kareler (fin + 30 + kare).
  const BURSTS = [
    [300, 34, 1],
    [800, 52, 0.85],
    [540, 74, 1.1],
    [230, 92, 0.8],
    [850, 104, 0.95],
    [420, 128, 0.75],
    [700, 146, 0.85],
    [180, 170, 0.7],
    [900, 188, 0.8],
    [540, 206, 1],
    [320, 230, 0.7],
    [760, 248, 0.75],
  ];
  BURSTS.forEach(([x, at, size], k) => {
    const t = F0 + FR(30 + at);
    m.crack(t, 0.17 * size);
    m.chime(t + 0.12, 84 + ((k * 5) % 12), 0.018 * size, x / 540 - 1);
    m.chime(t + 0.3, 91 + ((k * 7) % 8), 0.012 * size, 1 - x / 540);
  });
  // "Auld Lang Syne" ilk dizesi, F majör: öncü vuruş + 4 ölçü.
  const beat = 0.4;
  const t0 = write + 1.3;
  const melody = [
    [60, 1],
    [65, 1.5],
    [65, 0.5],
    [65, 1],
    [69, 1],
    [67, 1.5],
    [65, 0.5],
    [67, 1],
    [69, 1],
    [65, 1.5],
    [65, 0.5],
    [69, 1],
    [72, 1],
    [74, 3],
  ];
  let b = 0;
  for (const [note, d] of melody) {
    m.piano(t0 + b * beat, note + 12, 0.08, 0.1, Math.max(1.2, d * beat + 0.8));
    m.strings(t0 + b * beat, [note], d * beat, 0.04, 0.05, 0.3);
    b += d;
  }
  const bars = [CH.F, CH.CE, CH.F, CH.Bb];
  bars.forEach((ch, i) => {
    const t = t0 + (1 + i * 4) * beat;
    m.strings(t, ch.pad, 4 * beat + 0.2, 0.1, 0.25, 0.6);
    m.piano(t, ch.bass, 0.07, -0.1, 3);
    [0, 1, 2, 3].forEach((k) =>
      m.piano(t + k * beat + 0.02, ch.arp[1 + (k % 3)], 0.035, -0.3, 1.4),
    );
  });
  const end = t0 + 17 * beat + 0.1;
  m.strings(
    end,
    [29, 41, 53, 60, 65, 69],
    Math.max(0.5, total - end),
    0.11,
    0.3,
    1.2,
  );
  [41, 53, 60, 65, 69, 72, 77].forEach((note, k) =>
    m.piano(end + k * 0.06, note, 0.06, (k - 3) * 0.12, 3.5),
  );
  m.chime(end + 0.4, 89, 0.03, 0.2);
}

function birthdayFinale() {
  // "Happy Birthday to You", F majör, 3/4: öncü vuruş + 8 ölçü. [nota, vuruş]
  const beat = 0.36;
  const t0 = write + 1.0;
  const melody = [
    [60, 0.75],
    [60, 0.25],
    [62, 1],
    [60, 1],
    [65, 1],
    [64, 2],
    [60, 0.75],
    [60, 0.25],
    [62, 1],
    [60, 1],
    [67, 1],
    [65, 2],
    [60, 0.75],
    [60, 0.25],
    [72, 1],
    [69, 1],
    [65, 1],
    [64, 1],
    [62, 2],
    [70, 0.75],
    [70, 0.25],
    [69, 1],
    [65, 1],
    [67, 1],
    [65, 3],
  ];
  let b = 0;
  for (const [note, d] of melody) {
    m.piano(
      t0 + b * beat,
      note + 12,
      0.085,
      0.1,
      Math.max(1.2, d * beat + 0.8),
    );
    m.strings(t0 + b * beat, [note], d * beat, 0.04, 0.05, 0.3);
    b += d;
  }
  // [başlangıç vuruşu, akor, vuruş sayısı]
  const bars = [
    [1, CH.F, 3],
    [4, CH.C, 3],
    [7, CH.C, 3],
    [10, CH.F, 3],
    [13, CH.F, 3],
    [16, CH.Bb, 4],
    [20, CH.FA, 2],
    [22, CH.C, 1],
  ];
  bars.forEach(([at, ch, len]) => {
    const t = t0 + at * beat;
    m.strings(t, ch.pad, len * beat + 0.2, 0.09, 0.2, 0.5);
    m.piano(t, ch.bass, 0.07, -0.1, 2.5);
    for (let k = 1; k < len; k++)
      m.piano(t + k * beat + 0.02, ch.arp[1 + (k % 3)], 0.035, -0.3, 1.2);
  });
  const end = t0 + 23 * beat;
  m.strings(end, [29, 41, 53, 60, 65, 69], total - end, 0.11, 0.3, 1.5);
  [41, 53, 60, 65, 69, 72, 77].forEach((note, k) =>
    m.piano(end + k * 0.06, note, 0.06, (k - 3) * 0.12, 4),
  );
  [84, 89, 93].forEach((note, k) =>
    m.chime(end + 0.5 + k * 0.12, note, 0.03, 0.2),
  );
}

function loveFinale() {
  const o = write + 3.0;
  m.strings(o, CH.Bb.pad, 1.8, 0.09, 0.5, 0.6);
  arp(o, CH.Bb.arp, 0.45, 4, 0.04);
  m.piano(o, 70 + 7, 0.055, 0.12, 2);
  m.strings(o + 1.8, CH.C.pad, 1.8, 0.09, 0.5, 0.6);
  arp(o + 1.8, CH.C.arp, 0.45, 4, 0.04);
  m.piano(o + 1.8, 76, 0.055, 0.12, 2);
  const end = o + 3.6;
  m.strings(end, [29, 41, 53, 60, 65, 69], total - end, 0.11, 0.6, 1.5);
  [41, 53, 60, 65, 69, 72, 77].forEach((note, k) =>
    m.piano(end + k * 0.09, note, 0.06, (k - 3) * 0.12, 4),
  );
  m.chime(end + 0.8, 89, 0.03 * CHIME, 0.2);
}
