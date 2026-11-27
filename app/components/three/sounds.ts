// Efectos creados con Web Audio: no usan archivos de sonido.
import { useSyncExternalStore } from "react";

export type Effect = "beep" | "zap" | "slide" | "creak" | "poof" | "rustle" | "switch" | "clink" | "clang" | "thud" | "ratchet" | "rattle" | "hiss";

let context: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;

// Debe llamarse desde un clic: los navegadores no dejan sonar nada antes.
export function unlockAudio() {
  context ??= new AudioContext();
  void context.resume();
}

function noise(ctx: AudioContext) {
  if (!noiseBuffer) {
    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer;
  source.loop = true;
  return source;
}

// Un golpe que se apaga solo.
function envelope(ctx: AudioContext, start: number, length: number, volume: number) {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  gain.connect(ctx.destination);
  return gain;
}

function tone(ctx: AudioContext, frequency: number, start: number, length: number, volume: number, type: OscillatorType = "sine") {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.value = frequency;
  osc.connect(envelope(ctx, start, length, volume));
  osc.start(start);
  osc.stop(start + length);
}

function burst(ctx: AudioContext, frequency: number, start: number, length: number, volume: number) {
  const source = noise(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = frequency;
  source.connect(filter).connect(envelope(ctx, start, length, volume));
  source.start(start);
  source.stop(start + length);
}

export function play(effect: Effect) {
  const ctx = context;
  if (!ctx) return;
  const now = ctx.currentTime;
  if (effect === "switch") {
    // Chasquido seco de interruptor: dos clics muy seguidos.
    burst(ctx, 2600, now, 0.035, 0.45);
    tone(ctx, 170, now, 0.05, 0.2, "square");
    burst(ctx, 4200, now + 0.055, 0.025, 0.3);
  } else if (effect === "beep") {
    tone(ctx, 1320, now, 0.09, 0.09, "square");
    tone(ctx, 1760, now + 0.09, 0.09, 0.06, "square");
  } else if (effect === "zap") {
    // Cambio de dimensión: un barrido eléctrico.
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(2400, now + 0.3);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.6);
    osc.connect(envelope(ctx, now, 0.65, 0.1));
    osc.start(now);
    osc.stop(now + 0.65);
    burst(ctx, 3000, now, 0.4, 0.14);
  } else if (effect === "slide") {
    burst(ctx, 420, now, 0.75, 0.3);
    tone(ctx, 95, now + 0.68, 0.14, 0.22, "triangle");
  } else if (effect === "creak") {
    for (let i = 0; i < 16; i++) tone(ctx, 210 + Math.sin(i * 0.9) * 70 + i * 9, now + i * 0.045, 0.06, 0.045, "sawtooth");
  } else if (effect === "poof") {
    burst(ctx, 260, now, 0.28, 0.35);
  } else if (effect === "rustle") {
    [0, 0.13, 0.27].forEach((t) => burst(ctx, 3800, now + t, 0.12, 0.09));
  } else if (effect === "clink") {
    [2100, 3150].forEach((f, i) => tone(ctx, f * (0.92 + Math.random() * 0.16), now + i * 0.07, 0.4, 0.07));
  } else if (effect === "clang") {
    [196, 523, 831, 1244].forEach((f, i) => tone(ctx, f, now, 1.4 - i * 0.22, 0.11 / (i + 1), "triangle"));
    burst(ctx, 900, now, 0.09, 0.12);
  } else if (effect === "thud") {
    // Mismos instantes en que cae el martillo.
    [0.34, 0.68, 1.02].forEach((t, i) => {
      tone(ctx, 130, now + t, 0.16, 0.22 / (i + 1), "triangle");
      burst(ctx, 1500, now + t, 0.05, 0.14 / (i + 1));
    });
  } else if (effect === "ratchet") {
    for (let i = 0; i < 9; i++) burst(ctx, 3200, now + i * i * 0.011, 0.035, 0.2);
  } else if (effect === "rattle") {
    for (let i = 0; i < 7; i++) tone(ctx, 700 + Math.random() * 1600, now + i * 0.065, 0.09, 0.05, "square");
  } else {
    burst(ctx, 5200, now, 0.75, 0.16);
  }
}

// Radio sin señal: estática que sube y baja, y un silbido que busca emisora.
// Devuelve la función que la apaga.
export function startRadio() {
  const ctx = context;
  if (!ctx) return () => {};
  const now = ctx.currentTime;
  const output = ctx.createGain();
  output.gain.setValueAtTime(0, now);
  output.gain.linearRampToValueAtTime(1, now + 0.2);
  output.connect(ctx.destination);

  const hiss = noise(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1800;
  filter.Q.value = 0.7;
  const level = ctx.createGain();
  level.gain.value = 0.09;
  hiss.connect(filter).connect(level).connect(output);

  const wobble = ctx.createOscillator();
  wobble.type = "square";
  wobble.frequency.value = 7.3;
  const depth = ctx.createGain();
  depth.gain.value = 0.035;
  wobble.connect(depth).connect(level.gain);

  const whistle = ctx.createOscillator();
  whistle.frequency.value = 900;
  const sweep = ctx.createOscillator();
  sweep.frequency.value = 0.45;
  const range = ctx.createGain();
  range.gain.value = 520;
  sweep.connect(range).connect(whistle.frequency);
  const soft = ctx.createGain();
  soft.gain.value = 0.012;
  whistle.connect(soft).connect(output);

  const sources = [hiss, wobble, whistle, sweep];
  sources.forEach((s) => s.start());

  return () => {
    const end = ctx.currentTime;
    output.gain.cancelScheduledValues(end);
    output.gain.setValueAtTime(output.gain.value, end);
    output.gain.linearRampToValueAtTime(0, end + 0.18);
    sources.forEach((s) => s.stop(end + 0.2));
  };
}

// Grillos del patio. Devuelve la función que los calla.
export function startCrickets() {
  const ctx = context;
  if (!ctx) return () => {};
  const chirp = () => {
    const start = ctx.currentTime;
    for (let i = 0; i < 4; i++) tone(ctx, 4300, start + i * 0.055, 0.035, 0.022);
  };
  chirp();
  const timer = setInterval(chirp, 720);
  return () => clearInterval(timer);
}

// El sonido se activa una vez y vale para el garaje y para la sala.
let audible = false;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};

export function toggleAudible() {
  if (!audible) unlockAudio();
  audible = !audible;
  listeners.forEach((listener) => listener());
}

export function useAudible() {
  return useSyncExternalStore(subscribe, () => audible, () => false);
}
