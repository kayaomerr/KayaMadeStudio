// Ortak ses sentezleyici: piyano, yaylılar, timpani, çan, mühür çıtırtısı, kâğıt hışırtısı, ters zil
// ve basit bir yankı. Tamamen kodla üretilir, lisans sorunu yok.
// (scripts/baby-announcement-video/music-luxe.mjs içindeki araçların süresi ayarlanabilir kopyası.)
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "../..");
export const SR = 44100;
const TAU = Math.PI * 2;
export const midi = (m) => 440 * 2 ** ((m - 69) / 12);

export const make = (seconds) => {
  const N = Math.round(SR * seconds);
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
    const out = path.resolve(ROOT, file);
    mkdirSync(path.dirname(out), { recursive: true });
    writeFileSync(out, Buffer.concat([h, pcm]));
    console.log(`Yazıldı: ${path.relative(ROOT, out)}`);
  };
  return { piano, strings, timpani, chime, crack, paper, swell, write };
};
