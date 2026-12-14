// Airbnb check-in şablonu için sıcak, sakin lo-fi arka plan müziği sentezler.
// Tamamen kodla üretilir: dış servis yok, lisans sorunu yok (Etsy'de ticari satış için güvenli).
//
//   npm run airbnb:music   -> public/airbnb-welcome-video/music.wav
//
// 120 BPM, 1 ölçü = 2 sn. Şablonda her sahne 4 sn = 2 ölçü, akorlar sahne geçişlerinde değişir.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "../..");
const OUT = path.join(ROOT, "public/airbnb-welcome-video/music.wav");
const SR = 44100;
const BPM = 120;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;
const SECONDS = 30;
const N = SR * SECONDS;
const TAU = Math.PI * 2;

const L = new Float32Array(N);
const R = new Float32Array(N);
const send = new Float32Array(N); // reverb gönderimi (mono)

let seed = 2026;
const rand = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
const noise = () => rand() * 2 - 1;
const midi = (m) => 440 * 2 ** ((m - 69) / 12);

const add = (i, v, pan, rev) => {
  if (i < 0 || i >= N) return;
  L[i] += v * Math.cos((pan + 1) * (Math.PI / 4));
  R[i] += v * Math.sin((pan + 1) * (Math.PI / 4));
  send[i] += v * rev;
};

// Elektrikli piyano benzeri ton: sinüs + sönen üst harmonikler + hafif tremolo.
const ep = (t0, note, dur, amp, pan = 0) => {
  const f = midi(note);
  const s0 = Math.round(t0 * SR);
  const n = Math.round((dur + 1.2) * SR);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.006) * Math.exp(-2.2 * t) * (t > dur ? Math.exp(-6 * (t - dur)) : 1);
    const v =
      Math.sin(TAU * f * t) +
      0.35 * Math.sin(TAU * f * 2 * t) * Math.exp(-5 * t) +
      0.12 * Math.sin(TAU * f * 3.01 * t) * Math.exp(-9 * t);
    const trem = 1 + 0.08 * Math.sin(TAU * 4.5 * t);
    add(s0 + i, v * env * amp * trem, pan, 0.35);
  }
};

// Yumuşak pad: yavaş atak, hafif detune.
const pad = (t0, notes, dur, amp) => {
  const s0 = Math.round(t0 * SR);
  const n = Math.round(dur * SR);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.8) * Math.min(1, (dur - t) / 0.8);
    let l = 0;
    let r = 0;
    for (const m of notes) {
      const f = midi(m);
      l += Math.sin(TAU * f * 0.998 * t);
      r += Math.sin(TAU * f * 1.002 * t);
    }
    const k = (env * amp) / notes.length;
    if (s0 + i < N) {
      L[s0 + i] += l * k;
      R[s0 + i] += r * k;
      send[s0 + i] += (l + r) * k * 0.25;
    }
  }
};

const bass = (t0, note, dur, amp) => {
  const f = midi(note);
  const s0 = Math.round(t0 * SR);
  const n = Math.round(dur * SR);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.01) * Math.exp(-1.5 * t) * Math.min(1, (dur - t) / 0.05);
    const v = Math.sin(TAU * f * t) + 0.25 * Math.sin(TAU * f * 2 * t);
    add(s0 + i, v * env * amp, 0, 0.05);
  }
};

const kick = (t0, amp) => {
  const s0 = Math.round(t0 * SR);
  let ph = 0;
  for (let i = 0; i < SR * 0.35; i++) {
    const t = i / SR;
    ph += (TAU * (45 + 70 * Math.exp(-28 * t))) / SR;
    add(s0 + i, Math.sin(ph) * Math.exp(-9 * t) * amp, 0, 0.02);
  }
};

// Yüksek geçiren gürültü: hat / shaker.
const hat = (t0, amp, decay = 40, pan = 0.3) => {
  const s0 = Math.round(t0 * SR);
  let prev = 0;
  for (let i = 0; i < SR * 0.12; i++) {
    const t = i / SR;
    const x = noise();
    const hp = x - prev;
    prev = x;
    add(s0 + i, hp * Math.exp(-decay * t) * amp, pan, 0.1);
  }
};

const snap = (t0, amp) => {
  const s0 = Math.round(t0 * SR);
  for (let i = 0; i < SR * 0.2; i++) {
    const t = i / SR;
    const v = noise() * 0.6 + Math.sin(TAU * 190 * t) * 0.5;
    add(s0 + i, v * Math.exp(-22 * t) * amp, -0.1, 0.3);
  }
};

// ---------- Düzenleme ----------
// F majör, sıcak: Fmaj7 – Dm9 – Bbmaj7 – C6/9 (her akor 2 ölçü)
const CHORDS = [
  { root: 41, notes: [65, 69, 72, 76] }, // Fmaj7
  { root: 38, notes: [62, 65, 69, 76] }, // Dm9 (E üstte)
  { root: 46, notes: [62, 65, 69, 70] }, // Bbmaj7
  { root: 36, notes: [64, 67, 69, 74] }, // C6/9
];
const BARS = Math.ceil(SECONDS / BAR); // 15
const MELODY = [0, 2, 1, 3, 2, 1, 0, 2]; // akor notalarından arpej deseni (8'lik)

for (let bar = 0; bar < BARS; bar++) {
  const chord = CHORDS[Math.floor(bar / 2) % CHORDS.length];
  const t = bar * BAR;
  const last = bar === BARS - 1;
  if (bar % 2 === 0) pad(t, chord.notes.map((m) => m - 12), BAR * 2, 0.05);

  if (last) {
    // Son ölçü: tek akor, çınlayarak biter.
    chord.notes.forEach((m, k) => ep(t + k * 0.03, m, BAR * 0.8, 0.07, (k - 1.5) * 0.25));
    bass(t, chord.root, BAR * 0.9, 0.22);
    continue;
  }

  // EP: 1 ve 3. vuruşta yumuşak akor + 8'lik arpej (ilk ölçüde sadece akor).
  for (const beat of [0, 2]) {
    chord.notes.forEach((m, k) => ep(t + beat * BEAT + k * 0.012, m, BEAT * 1.6, 0.045, (k - 1.5) * 0.3));
  }
  if (bar > 0) {
    MELODY.forEach((idx, k) => {
      if (k % 4 === 0) return; // akor vuruşlarıyla çakışmasın
      const swing = k % 2 ? BEAT * 0.08 : 0;
      ep(t + (k * BEAT) / 2 + swing, chord.notes[idx] + 12, BEAT * 0.5, 0.028, k % 2 ? 0.45 : -0.45);
    });
  }

  // Bas
  bass(t, chord.root, BEAT * 1.8, 0.22);
  bass(t + BEAT * 2.5, chord.root + (bar % 2 ? 7 : 0), BEAT * 1.3, 0.16);

  // Davul (ilk ölçü sakin giriş)
  if (bar > 0) {
    kick(t, 0.32);
    kick(t + BEAT * 2.5, 0.2);
    snap(t + BEAT, 0.07);
    snap(t + BEAT * 3, 0.07);
    for (let e = 0; e < 8; e++) hat(t + (e * BEAT) / 2 + (e % 2 ? BEAT * 0.08 : 0), e % 2 ? 0.05 : 0.025);
  } else {
    for (let e = 4; e < 8; e++) hat(t + (e * BEAT) / 2, 0.02 * (e - 3) * 0.5);
  }
}

// ---------- Reverb (Schroeder: 4 comb + 2 allpass) ----------
const rev = new Float32Array(N);
for (const [d, g] of [
  [1557, 0.8],
  [1617, 0.79],
  [1491, 0.78],
  [1422, 0.77],
]) {
  const buf = new Float32Array(d);
  let lp = 0;
  for (let i = 0; i < N; i++) {
    const y = buf[i % d];
    lp = y * 0.6 + lp * 0.4; // yüksekleri yumuşat
    buf[i % d] = send[i] + lp * g;
    rev[i] += y * 0.25;
  }
}
for (const [d, g] of [
  [225, 0.5],
  [556, 0.5],
]) {
  const buf = new Float32Array(d);
  for (let i = 0; i < N; i++) {
    const b = buf[i % d];
    const y = -rev[i] + b;
    buf[i % d] = rev[i] + b * g;
    rev[i] = y;
  }
}

// ---------- Miks & yazma ----------
let peak = 0;
for (let i = 0; i < N; i++) {
  const fadeIn = Math.min(1, i / (SR * 0.3));
  const fadeOut = Math.min(1, (N - i) / (SR * 1.5));
  L[i] = Math.tanh((L[i] + rev[i] * 0.9) * 1.2) * fadeIn * fadeOut;
  R[i] = Math.tanh((R[i] + rev[i] * 0.9) * 1.2) * fadeIn * fadeOut;
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
}
const gain = 0.89 / peak; // ~ -1 dBFS
const pcm = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) {
  pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * gain)) * 32767), i * 4);
  pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * gain)) * 32767), i * 4 + 2);
}
const header = Buffer.alloc(44);
header.write("RIFF", 0);
header.writeUInt32LE(36 + pcm.length, 4);
header.write("WAVEfmt ", 8);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20);
header.writeUInt16LE(2, 22);
header.writeUInt32LE(SR, 24);
header.writeUInt32LE(SR * 4, 28);
header.writeUInt16LE(4, 32);
header.writeUInt16LE(16, 34);
header.write("data", 36);
header.writeUInt32LE(pcm.length, 40);
mkdirSync(path.dirname(OUT), { recursive: true });
writeFileSync(OUT, Buffer.concat([header, pcm]));
console.log(`Yazıldı: ${path.relative(ROOT, OUT)} (${SECONDS} sn, tepe ${(20 * Math.log10(peak)).toFixed(1)} dB önce normalize)`);
