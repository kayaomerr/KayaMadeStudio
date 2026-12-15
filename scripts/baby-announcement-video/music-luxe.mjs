// Premium ("Old Money") bebek videoları için piyano + yaylı müzik sentezler. Tamamen kodla, lisans sorunu yok.
//   luxe-reveal.wav        III-II-I vuruşları (4,0/5,0/6,0 sn), mühür çatlaması (7,0), kâğıt sesi (7,13),
//                          yükselen yaylılar ve 11,47 sn'de açılış akoru ("Girl"/"Boy" yazılırken)
//   luxe-announcement.wav  sakin piyano teması, mühür (3,33), kâğıt sesi, 7,87 sn'de isimle çan ve akor
//   npm run baby:music-luxe -> public/baby-announcement-video/luxe-*.wav
// Zamanlar src/baby-announcement-video/LuxeVideo.tsx içindeki TIMES ile aynıdır.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "../..");
const SR = 44100;
const SECONDS = 18;
const N = SR * SECONDS;
const TAU = Math.PI * 2;
const FR = (f) => f / 30; // video karesi -> saniye
const midi = (m) => 440 * 2 ** ((m - 69) / 12);

const make = () => {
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
    const out = path.join(ROOT, "public/baby-announcement-video", file);
    mkdirSync(path.dirname(out), { recursive: true });
    writeFileSync(out, Buffer.concat([h, pcm]));
    console.log(`Yazıldı: ${path.relative(ROOT, out)}`);
  };
  return { piano, strings, timpani, chime, crack, paper, swell, write };
};

// Arpej: akorun notalarını yukarı-aşağı sırayla çalar.
const arp = (m, t0, notes, step, count, amp, pan = 0.3) => {
  for (let k = 0; k < count; k++) {
    const idx = k % (notes.length * 2 - 2);
    const n =
      idx < notes.length ? notes[idx] : notes[notes.length * 2 - 2 - idx];
    m.piano(
      t0 + k * step,
      n,
      amp * (k % 4 === 0 ? 1 : 0.75),
      k % 2 ? pan : -pan,
    );
  }
};

// D majör. Akorlar (piyano için orta bölge).
const Dm = {
  D: [62, 66, 69, 74],
  Bm: [59, 62, 66, 71],
  G: [55, 62, 67, 71],
  A: [57, 61, 64, 69],
  Asus: [57, 62, 64, 69],
  Em: [55, 59, 64, 67],
};

// ---------- Reveal ----------
{
  const m = make();
  // 0-4 sn: sessiz merak. Bm - G, seyrek arpej, alçak yaylılar.
  m.strings(0.1, [47, 54, 59], 2.0, 0.07, 1.0, 0.8);
  m.strings(2.0, [43, 50, 55], 2.0, 0.07, 0.8, 0.8);
  arp(m, 0.15, Dm.Bm, 0.5, 4, 0.05);
  arp(m, 2.15, Dm.G, 0.5, 4, 0.05);
  // III II I: timpani + alçak piyano oktavı + yükselen yaylı
  FR(120);
  [
    [FR(120), 45, [57, 61, 64]],
    [FR(150), 47, [59, 62, 66]],
    [FR(180), 49, [61, 64, 69]],
  ].forEach(([t, n, ch], i) => {
    m.timpani(t, n - 12, 0.17 + i * 0.03);
    m.piano(t, n, 0.11, 0);
    m.piano(t, n - 12, 0.09, 0);
    m.strings(t, ch, 0.95, 0.07 + i * 0.015, 0.15, 0.6);
  });
  // Mühür ve kâğıt
  m.crack(FR(210), 0.55);
  m.paper(FR(214), 1.0, 0.5);
  m.paper(FR(240), 1.6, 0.35);
  // 7-11,4 sn: yükselen Asus yaylılar, tremolo benzeri piyano
  m.strings(
    FR(212),
    [45, 52, 57, 62, 64],
    FR(344) - FR(212),
    0.12,
    0.6,
    0.4,
    2.2,
  );
  for (let t = FR(250); t < FR(340); t += 0.25)
    m.piano(
      t,
      69 + (Math.round((t - FR(250)) * 4) % 2 ? 2 : 0),
      0.03 + ((t - FR(250)) / 3) * 0.03,
      0.2,
    );
  m.swell(FR(344), 1.6, 0.12);
  // 11,47 sn: açılış. Büyük D akoru, çan glisandosu.
  const B = FR(344);
  m.timpani(B, 38, 0.45);
  [38, 50, 57, 62, 66, 69, 74].forEach((n, k) =>
    m.piano(B + k * 0.012, n, 0.11, (k - 3) * 0.1, 4),
  );
  m.strings(B, [50, 57, 62, 66, 69, 74], 3.2, 0.16, 0.08, 2.5);
  [74, 78, 81, 86, 90, 93].forEach((n, k) =>
    m.chime(B + 0.05 + k * 0.06, n, 0.05, (k - 2.5) * 0.15),
  );
  // Sonrası: G - A - D sıcak kapanış, melodi
  const mel = [
    [0.0, 78],
    [0.5, 76],
    [1.0, 74],
    [1.5, 76],
    [2.0, 78],
    [2.75, 81],
    [3.5, 79],
    [4.0, 78],
  ];
  const t2 = B + 2.6;
  m.strings(t2, [43, 55, 59, 62, 67], 1.6, 0.1, 0.5, 0.8);
  arp(m, t2, Dm.G, 0.4, 4, 0.045);
  m.strings(t2 + 1.6, [45, 57, 61, 64, 69], 1.6, 0.1, 0.5, 0.8);
  arp(m, t2 + 1.6, Dm.A, 0.4, 4, 0.045);
  mel.forEach(([dt, n]) => m.piano(t2 + dt * 0.8, n, 0.07, 0.15));
  m.strings(t2 + 3.2, [38, 50, 57, 62, 66], 2.4, 0.11, 0.5, 2.0);
  [50, 57, 62, 66, 69, 74].forEach((n, k) =>
    m.piano(t2 + 3.2 + k * 0.08, n, 0.07, (k - 3) * 0.12, 3.5),
  );
  m.write("luxe-reveal.wav");
}

// ---------- Announcement ----------
{
  const m = make();
  // Sakin tema: D - Bm - G - A, her akor ~1,67 sn; 3,33 sn'de mühür, 7,87 sn'de isim.
  const prog = [Dm.D, Dm.Bm, Dm.G, Dm.A, Dm.D, Dm.Bm, Dm.Em, Dm.A, Dm.D, Dm.D];
  const roots = [50, 47, 43, 45, 50, 47, 40, 45, 50, 50];
  const step = 5 / 3;
  const melody = [
    [74, 76, 78],
    [78, 76, 74],
    [71, 74, 79],
    [76, 73, 69],
    [78, 81, 83],
    [81, 78, 76],
    [79, 76, 74],
    [73, 76, 81],
    [78],
    [],
  ];
  prog.forEach((ch, i) => {
    const t = i * step;
    if (t >= SECONDS) return;
    arp(m, t + 0.05, ch, step / 4, 4, 0.04);
    m.piano(t, roots[i] - 12, 0.06, 0, 3);
    if (i >= 2)
      m.strings(t, [roots[i], ...ch.slice(1, 3)], step, 0.07, 0.6, 0.6);
    if (i >= 1)
      melody[i].forEach((n, k) =>
        m.piano(t + k * (step / 3) + 0.02, n, 0.06, 0.12),
      );
  });
  m.crack(FR(100), 0.5);
  m.paper(FR(104), 1.0, 0.45);
  m.paper(FR(130), 1.6, 0.3);
  m.swell(FR(236), 1.2, 0.07);
  [74, 78, 81, 86, 90].forEach((n, k) =>
    m.chime(FR(236) + k * 0.07, n, 0.045, (k - 2) * 0.15),
  );
  m.strings(FR(236), [50, 57, 62, 66, 69], 3.0, 0.12, 0.1, 2.0);
  m.strings(14.6, [38, 50, 57, 62, 66], 2.6, 0.1, 0.5, 2.0);
  [50, 57, 62, 66, 69, 74].forEach((n, k) =>
    m.piano(14.6 + k * 0.08, n, 0.06, (k - 3) * 0.12, 3.4),
  );
  m.write("luxe-announcement.wav");
}
