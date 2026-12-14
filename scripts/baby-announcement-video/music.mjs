// Bebek duyurusu videoları için iki müzik sentezler (tamamen kodla, lisans sorunu yok):
//   lullaby.wav  sakin müzik kutusu ninnisi (duyuru videosu)
//   reveal.wav   merak, 3-2-1 sayımı, davul gümbürtüsü ve 8. saniyede kutlama (cinsiyet açıklama)
//
//   npm run baby:music   -> public/baby-announcement-video/*.wav
// Zamanlar videodaki sahnelerle aynı: sayım 4,0 / 5,33 / 6,67 sn, açıklama 8,0 sn, video 18 sn.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "../..");
const SR = 44100;
const SECONDS = 18;
const N = SR * SECONDS;
const TAU = Math.PI * 2;
const BEAT = 60 / 90;
const BAR = BEAT * 4;
const midi = (m) => 440 * 2 ** ((m - 69) / 12);

const make = () => {
  const L = new Float32Array(N);
  const R = new Float32Array(N);
  const send = new Float32Array(N);
  let seed = 7;
  const noise = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
  const add = (i, v, pan, rev) => {
    if (i < 0 || i >= N) return;
    L[i] += v * Math.cos((pan + 1) * (Math.PI / 4));
    R[i] += v * Math.sin((pan + 1) * (Math.PI / 4));
    send[i] += v * rev;
  };
  // Müzik kutusu / çelesta: temel + uyumsuz üst kısmi tonlar, hızlı sönüm.
  const bell = (t0, note, amp, pan = 0, decay = 2.4) => {
    const f = midi(note);
    const s0 = Math.round(t0 * SR);
    for (let i = 0; i < SR * 2.5; i++) {
      const t = i / SR;
      const env = Math.min(1, t / 0.003) * Math.exp(-decay * t);
      const v =
        Math.sin(TAU * f * t) +
        0.4 * Math.sin(TAU * f * 2.0 * t) * Math.exp(-4 * t) +
        0.18 * Math.sin(TAU * f * 3.0 * t) * Math.exp(-7 * t) +
        0.08 * Math.sin(TAU * f * 4.2 * t) * Math.exp(-12 * t);
      add(s0 + i, v * env * amp, pan, 0.45);
    }
  };
  const pad = (t0, notes, dur, amp) => {
    const s0 = Math.round(t0 * SR);
    for (let i = 0; i < dur * SR; i++) {
      const t = i / SR;
      const env = Math.min(1, t / 1.0) * Math.min(1, (dur - t) / 1.0);
      let l = 0;
      let r = 0;
      for (const m of notes) {
        l += Math.sin(TAU * midi(m) * 0.997 * t);
        r += Math.sin(TAU * midi(m) * 1.003 * t);
      }
      const k = (env * amp) / notes.length;
      if (s0 + i < N) {
        L[s0 + i] += l * k;
        R[s0 + i] += r * k;
        send[s0 + i] += (l + r) * k * 0.3;
      }
    }
  };
  const bass = (t0, note, dur, amp) => {
    const s0 = Math.round(t0 * SR);
    for (let i = 0; i < dur * SR; i++) {
      const t = i / SR;
      const env = Math.min(1, t / 0.02) * Math.exp(-1.2 * t) * Math.min(1, (dur - t) / 0.1);
      add(s0 + i, Math.sin(TAU * midi(note) * t) * env * amp, 0, 0.05);
    }
  };
  const noiseHit = (t0, dur, amp, decay, pan = 0, hp = true, rev = 0.2) => {
    const s0 = Math.round(t0 * SR);
    let prev = 0;
    for (let i = 0; i < dur * SR; i++) {
      const t = i / SR;
      const x = noise();
      const v = hp ? x - prev : x;
      prev = x;
      add(s0 + i, v * Math.exp(-decay * t) * amp, pan, rev);
    }
  };
  const kick = (t0, amp) => {
    const s0 = Math.round(t0 * SR);
    let ph = 0;
    for (let i = 0; i < SR * 0.4; i++) {
      const t = i / SR;
      ph += (TAU * (48 + 80 * Math.exp(-30 * t))) / SR;
      add(s0 + i, Math.sin(ph) * Math.exp(-8 * t) * amp, 0, 0.03);
    }
  };
  const wood = (t0, note, amp) => {
    const s0 = Math.round(t0 * SR);
    for (let i = 0; i < SR * 0.25; i++) {
      const t = i / SR;
      add(s0 + i, Math.sin(TAU * midi(note) * t) * Math.exp(-30 * t) * amp, 0, 0.3);
    }
  };
  const write = (file) => {
    const rev = new Float32Array(N);
    for (const [d, g] of [[1557, 0.84], [1617, 0.83], [1491, 0.82], [1422, 0.81]]) {
      const buf = new Float32Array(d);
      let lp = 0;
      for (let i = 0; i < N; i++) {
        const y = buf[i % d];
        lp = y * 0.55 + lp * 0.45;
        buf[i % d] = send[i] + lp * g;
        rev[i] += y * 0.25;
      }
    }
    for (const [d, g] of [[225, 0.5], [556, 0.5]]) {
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
      const fade = Math.min(1, i / (SR * 0.2)) * Math.min(1, (N - i) / (SR * 2));
      L[i] = Math.tanh((L[i] + rev[i]) * 1.1) * fade;
      R[i] = Math.tanh((R[i] + rev[i]) * 1.1) * fade;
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
  return { bell, pad, bass, noiseHit, kick, wood, write };
};

// D majör: D – Bm – G – A. Melodi akor notalarından, her ölçüde 8 sekizlik.
const CH = [
  { root: 38, notes: [62, 66, 69, 74], mel: [74, 78, 81, 78, 76, 74, 73, 74] },
  { root: 35, notes: [59, 62, 66, 71], mel: [74, 71, 74, 78, 76, 74, 71, 69] },
  { root: 43, notes: [59, 62, 67, 71], mel: [71, 74, 79, 78, 76, 74, 76, 79] },
  { root: 45, notes: [61, 64, 69, 73], mel: [76, 73, 76, 81, 79, 76, 73, 76] },
];

// ---------- Ninni (duyuru) ----------
{
  const m = make();
  const bars = Math.ceil(SECONDS / BAR);
  for (let b = 0; b < bars; b++) {
    const c = CH[b % 4];
    const t = b * BAR;
    m.pad(t, c.notes.map((x) => x - 12), BAR + 0.6, 0.05);
    m.bass(t, c.root, BAR * 0.9, 0.12);
    if (b === bars - 1) {
      [74, 78, 81, 86].forEach((n, k) => m.bell(t + k * 0.12, n, 0.06, (k - 1.5) * 0.3, 1.2));
      continue;
    }
    c.mel.forEach((n, k) => {
      if (b === 0 && k < 4) return; // yumuşak giriş
      m.bell(t + (k * BEAT) / 2, n, k % 2 ? 0.035 : 0.05, k % 2 ? 0.35 : -0.35);
    });
  }
  m.write("lullaby.wav");
}

// ---------- Açıklama (gender reveal) ----------
{
  const m = make();
  // 0-4 sn: merak, hafif müzik kutusu (Bm – G), soru gibi biten melodi.
  m.pad(0, [59, 62, 66, 71].map((x) => x - 12), 2.2, 0.05);
  m.pad(2, [59, 62, 67, 71].map((x) => x - 12), 2.3, 0.05);
  [71, 74, 78, 76, 74, 71, 73, 76].forEach((n, k) => m.bell(0.2 + k * 0.45, n, 0.045, k % 2 ? 0.3 : -0.3));
  // 4-8 sn: 3-2-1 sayımı, yükselen tahta vuruş + yükselen pad, son 1,3 sn davul gümbürtüsü.
  [[4.0, 69], [5.333, 71], [6.667, 73]].forEach(([t, n]) => {
    m.wood(t, n + 12, 0.25);
    m.kick(t, 0.35);
    m.bell(t, n + 12, 0.05, 0);
  });
  m.pad(4, [57, 61, 64, 69].map((x) => x - 12), 4.1, 0.06);
  for (let k = 0; k < 36; k++) {
    const t = 6.7 + k * (1.3 / 36);
    m.noiseHit(t, 0.06, 0.04 + (k / 36) * 0.12, 60, k % 2 ? 0.15 : -0.15, true, 0.1);
  }
  // 8 sn: kutlama vuruşu (kick + zil + yukarı doğru çan glissandosu).
  m.kick(8, 0.6);
  m.noiseHit(8, 1.8, 0.18, 2.2, 0, true, 0.5);
  [62, 66, 69, 74, 78, 81, 86, 90].forEach((n, k) => m.bell(8 + k * 0.045, n, 0.06, (k - 3.5) * 0.12, 1.6));
  // 8-18 sn: neşeli D – G – A – D, alkış ve kick.
  const seq = [CH[0], CH[2], CH[3], CH[0]];
  for (let b = 0; b < 4; b++) {
    const c = seq[b];
    const t = 8 + b * BAR * 0.9375; // biraz sıkışık: son akor 18 sn içinde çınlasın
    m.pad(t, c.notes.map((x) => x - 12), BAR, 0.05);
    m.bass(t, c.root, BAR * 0.8, 0.16);
    if (b === 3) {
      [74, 78, 81, 86].forEach((n, k) => m.bell(t + k * 0.1, n, 0.06, (k - 1.5) * 0.3, 1.1));
      continue;
    }
    c.mel.forEach((n, k) => m.bell(t + (k * BEAT) / 2, n, k % 2 ? 0.04 : 0.055, k % 2 ? 0.35 : -0.35));
    for (let q = 0; q < 4; q++) m.kick(t + q * BEAT, q % 2 ? 0.18 : 0.28);
    for (const q of [1, 3]) m.noiseHit(t + q * BEAT, 0.15, 0.1, 30, 0.1, false, 0.35);
  }
  m.write("reveal.wav");
}
