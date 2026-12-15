// Yılbaşı geri sayım videosu müziği. Tamamen kodla sentezlenir, lisans sorunu yok.
//   Bekleme: F – Dm – B♭ – C üzerine yumuşak yaylılar ve seyrek piyano, her saniye saat tıkırtısı.
//   Son 10 saniye: her saniye timpani + yükselen çan, sona doğru yükselen ışıltı.
//   Gece yarısı: büyük akor + zil, schedule.json'daki havai fişeklerle eş zamanlı patlamalar,
//   ardından "Auld Lang Syne" (geleneksel, kamu malı) piyano ve yaylılarla.
//   npm run nye:music -> public/nye-countdown-video/nye-60.wav, nye-180.wav
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "../..");
const SR = 44100;
const TAU = Math.PI * 2;
const midi = (m) => 440 * 2 ** ((m - 69) / 12);
const schedule = JSON.parse(
  readFileSync(
    path.join(ROOT, "src/nye-countdown-video/schedule.json"),
    "utf8",
  ),
);

const make = (N) => {
  const L = new Float32Array(N);
  const R = new Float32Array(N);
  const send = new Float32Array(N);
  let seed = 11;
  const noise = () =>
    ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
  const add = (i, v, pan, rev) => {
    if (i < 0 || i >= N) return;
    L[i] += v * Math.cos((pan + 1) * (Math.PI / 4));
    R[i] += v * Math.sin((pan + 1) * (Math.PI / 4));
    send[i] += v * rev;
  };
  // Piyano: hafif uyumsuz kısmi tonlar, perdeye göre sönüm, küçük çekiç tıkı.
  const piano = (t0, note, amp, pan = 0, len = 3.5) => {
    const f = midi(note);
    const s0 = Math.round(t0 * SR);
    const dec = 0.9 + (note - 48) * 0.035;
    const n = Math.round(len * SR);
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const env =
        Math.min(1, t / 0.004) *
        Math.exp(-dec * t) *
        Math.min(1, (len - t) / 0.3);
      let v = 0;
      for (let k = 1; k <= 6; k++) {
        const fk = f * k * (1 + 0.0004 * k * k);
        v += (Math.sin(TAU * fk * t) / k ** 1.3) * Math.exp(-k * 0.9 * t);
      }
      add(s0 + i, v * env * amp, pan, 0.4);
    }
    for (let i = 0; i < SR * 0.015; i++)
      add(s0 + i, noise() * Math.exp(-i / (SR * 0.003)) * amp * 0.15, pan, 0.1);
  };
  // Yaylılar: testere benzeri kısmi tonlar, 3 sesli koro, yavaş atak, vibrato.
  const strings = (
    t0,
    notes,
    dur,
    amp,
    attack = 0.8,
    release = 1.0,
    swell = 0,
  ) => {
    const s0 = Math.round(t0 * SR);
    const n = Math.round((dur + release) * SR);
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      let env =
        Math.min(1, t / attack) *
        (t > dur ? Math.exp(-(t - dur) / (release / 3)) : 1);
      if (swell) env *= 0.25 + 0.75 * Math.min(1, t / dur) ** swell;
      const vib = 1 + 0.0025 * Math.sin(TAU * 5.2 * t);
      let l = 0;
      let r = 0;
      for (const m of notes) {
        const f = midi(m) * vib;
        for (const [d, side] of [
          [0.997, -1],
          [1, 0],
          [1.003, 1],
        ]) {
          let v = 0;
          for (let k = 1; k <= 7; k++)
            v += Math.sin(TAU * f * d * k * t + k) / (k * 1.15);
          l += v * (side <= 0 ? 0.6 : 0.4);
          r += v * (side >= 0 ? 0.6 : 0.4);
        }
      }
      const k = (env * amp) / (notes.length * 3);
      if (s0 + i < N) {
        L[s0 + i] += l * k;
        R[s0 + i] += r * k;
        send[s0 + i] += (l + r) * k * 0.45;
      }
    }
  };
  const timpani = (t0, note, amp) => {
    const s0 = Math.round(t0 * SR);
    let ph = 0;
    for (let i = 0; i < SR * 2; i++) {
      const t = i / SR;
      ph += (TAU * midi(note) * (1 + 0.08 * Math.exp(-20 * t))) / SR;
      const v =
        Math.sin(ph) +
        0.3 * Math.sin(ph * 1.5) * Math.exp(-3 * t) +
        noise() * 0.25 * Math.exp(-40 * t);
      add(s0 + i, v * Math.exp(-2.2 * t) * amp, 0, 0.35);
    }
  };
  const chime = (t0, note, amp, pan = 0) => {
    const f = midi(note);
    const s0 = Math.round(t0 * SR);
    for (let i = 0; i < SR * 3; i++) {
      const t = i / SR;
      const v =
        Math.sin(TAU * f * t) +
        0.3 * Math.sin(TAU * f * 2.76 * t) * Math.exp(-3 * t) +
        0.15 * Math.sin(TAU * f * 5.4 * t) * Math.exp(-6 * t);
      add(
        s0 + i,
        v * Math.min(1, t / 0.002) * Math.exp(-1.6 * t) * amp,
        pan,
        0.6,
      );
    }
  };
  // Mühür çatlaması: kısa, kuru çıtırtı.
  const crack = (t0, amp) => {
    const s0 = Math.round(t0 * SR);
    for (const [dt, a] of [
      [0, 1],
      [0.018, 0.6],
      [0.041, 0.35],
    ]) {
      let prev = 0;
      for (let i = 0; i < SR * 0.06; i++) {
        const x = noise();
        const hp = x - prev;
        prev = x;
        add(
          s0 + Math.round(dt * SR) + i,
          hp * Math.exp(-i / (SR * 0.006)) * amp * a,
          0,
          0.25,
        );
      }
    }
  };
  // Kâğıt hışırtısı: bant geçiren gürültü, yavaş zarf.
  const paper = (t0, dur, amp) => {
    const s0 = Math.round(t0 * SR);
    let lp = 0;
    let lp2 = 0;
    for (let i = 0; i < dur * SR; i++) {
      const t = i / SR;
      const x = noise();
      lp += (x - lp) * 0.35;
      lp2 += (lp - lp2) * 0.08;
      const env =
        Math.sin(Math.PI * Math.min(1, t / dur)) ** 1.5 *
        (0.7 + 0.3 * Math.sin(TAU * 9 * t));
      add(s0 + i, (lp - lp2) * env * amp, 0.15 * Math.sin(TAU * 0.7 * t), 0.2);
    }
  };
  // Ters zil (yükselen ışıltı): açılıştan hemen önce.
  const swell = (tEnd, dur, amp) => {
    const s0 = Math.round((tEnd - dur) * SR);
    let prev = 0;
    for (let i = 0; i < dur * SR; i++) {
      const t = i / SR;
      const x = noise();
      const hp = x - prev;
      prev = x;
      add(s0 + i, hp * (t / dur) ** 3 * amp, 0, 0.5);
    }
  };
  const write = (file) => {
    const rev = new Float32Array(N);
    for (const [d, g] of [
      [1687, 0.86],
      [1601, 0.85],
      [2053, 0.84],
      [2251, 0.83],
    ]) {
      const buf = new Float32Array(d);
      let lp = 0;
      for (let i = 0; i < N; i++) {
        const y = buf[i % d];
        lp = y * 0.5 + lp * 0.5;
        buf[i % d] = send[i] + lp * g;
        rev[i] += y * 0.22;
      }
    }
    for (const [d, g] of [
      [347, 0.6],
      [113, 0.6],
    ]) {
      const buf = new Float32Array(d);
      for (let i = 0; i < N; i++) {
        const b = buf[i % d];
        const y = -rev[i] + b;
        buf[i % d] = rev[i] + b * g;
        rev[i] = y;
      }
    }
    let peak = 0;
    for (let i = 0; i < N; i++) {
      const fade =
        Math.min(1, i / (SR * 0.05)) * Math.min(1, (N - i) / (SR * 2));
      L[i] = Math.tanh((L[i] + rev[i]) * 1.05) * fade;
      R[i] = Math.tanh((R[i] + rev[i]) * 1.05) * fade;
      peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
    }
    const gain = 0.89 / peak;
    const pcm = Buffer.alloc(N * 4);
    for (let i = 0; i < N; i++) {
      pcm.writeInt16LE(Math.round(L[i] * gain * 32767), i * 4);
      pcm.writeInt16LE(Math.round(R[i] * gain * 32767), i * 4 + 2);
    }
    const h = Buffer.alloc(44);
    h.write("RIFF", 0);
    h.writeUInt32LE(36 + pcm.length, 4);
    h.write("WAVEfmt ", 8);
    h.writeUInt32LE(16, 16);
    h.writeUInt16LE(1, 20);
    h.writeUInt16LE(2, 22);
    h.writeUInt32LE(SR, 24);
    h.writeUInt32LE(SR * 4, 28);
    h.writeUInt16LE(4, 32);
    h.writeUInt16LE(16, 34);
    h.write("data", 36);
    h.writeUInt32LE(pcm.length, 40);
    const out = path.join(ROOT, "public/nye-countdown-video", file);
    mkdirSync(path.dirname(out), { recursive: true });
    writeFileSync(out, Buffer.concat([h, pcm]));
    console.log(`Yazıldı: ${path.relative(ROOT, out)}`);
  };
  // Saat tıkırtısı: kısa, tahta benzeri tık.
  const tick = (t0, amp, pan) => {
    const s0 = Math.round(t0 * SR);
    for (let i = 0; i < SR * 0.05; i++) {
      const t = i / SR;
      const v =
        (Math.sin(TAU * 1900 * t) * 0.6 + Math.sin(TAU * 3100 * t) * 0.4) *
        Math.exp(-t / 0.006);
      add(s0 + i, v * amp, pan, 0.15);
    }
  };
  // Zil çarpması (crash): uzun sönen, tiz gürültü.
  const crash = (t0, amp, dur = 3.5) => {
    const s0 = Math.round(t0 * SR);
    let prev = 0;
    for (let i = 0; i < SR * dur; i++) {
      const t = i / SR;
      const x = noise();
      const hp = x - prev * 0.6;
      prev = x;
      add(
        s0 + i,
        hp * Math.exp(-t / (dur / 4)) * amp,
        Math.sin(t * 3) * 0.3,
        0.5,
      );
    }
  };
  // Havai fişek: boğuk patlama + gecikmeli çıtırtılar.
  const pop = (t0, amp, pan, crackle) => {
    const s0 = Math.round(t0 * SR);
    let lp = 0;
    for (let i = 0; i < SR * 0.6; i++) {
      const t = i / SR;
      lp += (noise() - lp) * 0.06;
      const v = lp * 6 + Math.sin(TAU * 55 * t) * Math.exp(-t / 0.05);
      add(s0 + i, v * Math.exp(-t / 0.12) * amp, pan, 0.45);
    }
    for (let c = 0; c < crackle; c++) {
      const ct = t0 + 0.45 + ((noise() + 1) / 2) * 1.4;
      const cs = Math.round(ct * SR);
      const a = amp * (0.15 + ((noise() + 1) / 2) * 0.25);
      const p = pan + noise() * 0.4;
      let prev = 0;
      for (let i = 0; i < SR * 0.012; i++) {
        const x = noise();
        add(cs + i, (x - prev) * Math.exp(-i / (SR * 0.002)) * a, p, 0.3);
        prev = x;
      }
    }
  };
  // Roket ıslığı: yükselen, yumuşak hışırtı.
  const whoosh = (t0, dur, amp, pan) => {
    const s0 = Math.round(t0 * SR);
    let lp = 0;
    for (let i = 0; i < SR * dur; i++) {
      const t = i / SR;
      const k = 0.02 + 0.2 * (t / dur);
      lp += (noise() - lp) * k;
      add(s0 + i, lp * Math.sin(Math.PI * (t / dur)) * amp, pan, 0.3);
    }
  };
  return {
    piano,
    strings,
    timpani,
    chime,
    swell,
    write,
    tick,
    crash,
    pop,
    whoosh,
  };
};

const F = [53, 57, 60, 65];
const Dm = [50, 57, 62, 65];
const Bb = [46, 53, 58, 62];
const Cc = [48, 55, 60, 64];
const PROG = [
  [F, 41],
  [Dm, 38],
  [Bb, 34],
  [Cc, 36],
];

for (const COUNT of [60, 180]) {
  const total = COUNT + schedule.celebration;
  const m = make(SR * total);
  const M = COUNT; // gece yarısı (sn)

  // ---- Bekleme ----
  for (let t = 0, k = 0; t < M - 0.5; t += 4, k++) {
    const [ch, root] = PROG[k % 4];
    const lateness = Math.max(0, 1 - (M - t) / 40); // son 40 sn'de yükselir
    m.strings(
      t,
      [root, ch[1], ch[2]],
      Math.min(4, M - t),
      0.11 + lateness * 0.06,
      1.2,
      1.2,
    );
    m.piano(t + 0.02, root - 12, 0.09, 0, 3.5);
    const mel = [ch[3] + 12, ch[2] + 12, ch[1] + 12, ch[2] + 12];
    mel.forEach((n, i) => {
      if (t + i < M - 10)
        m.piano(
          t + i + 0.05,
          n,
          0.075 + lateness * 0.02,
          0.25 * (i % 2 ? 1 : -1),
        );
    });
  }
  for (let s = 1; s < M - 10; s++) m.tick(s, 0.09, s % 2 ? 0.25 : -0.25);

  // ---- Son 10 saniye ----
  const climb = [60, 62, 64, 65, 67, 69, 70, 72, 74, 77];
  for (let i = 0; i < 10; i++) {
    const t = M - 10 + i;
    m.timpani(t, 29 + (i % 2 ? 0 : 0), 0.14 + i * 0.02);
    m.chime(t, climb[i] + 12, 0.05 + i * 0.006, 0);
    m.tick(t, 0.07, 0);
  }
  m.strings(M - 10, [41, 48, 53, 60], 10, 0.14, 2, 0.3, 2.5);
  m.swell(M, 4, 0.16);

  // ---- Gece yarısı ----
  m.timpani(M, 29, 0.55);
  m.crash(M, 0.22, 5);
  [29, 41, 48, 53, 57, 60, 65, 69].forEach((n, k) =>
    m.piano(M + k * 0.01, n, 0.12, (k - 4) * 0.1, 4),
  );
  m.strings(M, [41, 53, 60, 65, 69, 72], 2, 0.16, 0.05, 2.5);
  [77, 81, 84, 89, 93, 96].forEach((n, k) =>
    m.chime(M + 0.05 + k * 0.06, n, 0.05, (k - 2.5) * 0.15),
  );
  for (const b of schedule.bursts) {
    const pan = (b.x / 1920) * 1.6 - 0.8;
    m.whoosh(M + b.t - 0.9, 0.9, 0.05, pan);
    m.pop(M + b.t, 0.16 * b.size, pan, b.type === "willow" ? 6 : 18);
  }

  // ---- Auld Lang Syne ----
  const t0 = M + schedule.music.auldLangSyne;
  const beat = schedule.music.beat;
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
    [74, 1],
    [72, 1.5],
    [69, 0.5],
    [69, 1],
    [65, 1],
    [67, 1.5],
    [65, 0.5],
    [67, 1],
    [69, 1],
    [65, 1.5],
    [62, 0.5],
    [62, 1],
    [60, 1],
    [65, 4],
  ];
  let b = 0;
  for (const [n, d] of melody) {
    m.piano(t0 + b * beat, n + 12, 0.15, 0.1, Math.max(1.2, d * beat + 0.8));
    b += d;
  }
  // Ölçü başına akor (öncü vuruştan sonra, 4 vuruş).
  const bars = [F, Cc, F, Bb, F, Cc, Bb, F];
  const roots = [41, 36, 41, 34, 41, 36, 34, 41];
  bars.forEach((ch, i) => {
    const t = t0 + (1 + i * 4) * beat;
    m.strings(t, [roots[i], ...ch.slice(1)], 4 * beat, 0.12, 0.3, 0.8);
    m.piano(t, roots[i], 0.07, -0.1, 3);
    [0, 1, 2, 3].forEach((k) =>
      m.piano(t + k * beat + 0.02, ch[1 + (k % 3)], 0.04, -0.3, 1.5),
    );
  });
  m.write(`nye-${COUNT}.wav`);
}
