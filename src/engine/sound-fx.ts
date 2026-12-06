import { getPetTrait } from "../presets/vault-pet-traits";
import type { SoundVoiceId, StudioRecipeExtension } from "../presets/vault-types";
import { playPetArchetypeSound } from "./sound-pet-fx";

export interface SoundVoiceMeta {
  id: SoundVoiceId;
  zh: string;
  en: string;
}

export const SOUND_VOICES: readonly SoundVoiceMeta[] = [
  { id: "none", zh: "🔇 静音", en: "🔇 Mute" },
  { id: "auto", zh: "✨ 随特效", en: "✨ Auto" },
  { id: "woodfish", zh: "🪵 木鱼", en: "🪵 Wood" },
  { id: "water", zh: "💧 水滴", en: "💧 Drop" },
  { id: "switch", zh: "⌨️ 机械轴", en: "⌨️ Key" },
  { id: "bamboo", zh: "🎋 竹敲", en: "🎋 Bamboo" },
  { id: "chime", zh: "🎐 风铃", en: "🎐 Chime" },
  { id: "bubble", zh: "🫧 气泡", en: "🫧 Pop" },
  { id: "zap", zh: "⚡ 电弧", en: "⚡ Zap" },
];

type PlayableVoice = Exclude<SoundVoiceId, "auto" | "none">;
export type SoundTrigger = "left" | "right" | "charge" | "wheel" | "special";

const XMAS_MELODIES: Record<"jingle" | "merry" | "silent", readonly number[]> = {
  jingle: [659.25, 659.25, 659.25, 659.25, 659.25, 659.25, 659.25, 783.99, 523.25, 587.33, 659.25, 698.46, 783.99, 1046.5],
  merry: [523.25, 698.46, 698.46, 783.99, 698.46, 659.25, 587.33, 783.99, 880.0, 783.99, 698.46, 659.25, 1046.5],
  silent: [783.99, 880.0, 783.99, 659.25, 783.99, 880.0, 783.99, 659.25, 1174.66, 987.77, 1046.5],
};
let sharedCtx: AudioContext | null = null;
let lastWheelSoundMs = 0;
let lastSpecialSoundMs = 0;
let jingleStep = 0;

export function playXmasPhrase(voice: SoundVoiceId, volume: number): void {
  if (voice === "none" || volume <= 0.01) return;
  const key: "jingle" | "merry" | "silent" = voice === "merry" || voice === "silent" ? voice : "jingle";
  const notes = XMAS_MELODIES[key].slice(0, 6);
  const ctx = getAudioCtx();
  if (!ctx) return;
  const peak = Math.min(0.32, Math.max(0.02, volume * 0.28));
  notes.forEach((freq, i) => {
    const start = ctx.currentTime + i * 0.165;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, start);
    g.gain.exponentialRampToValueAtTime(peak, start + 0.014);
    g.gain.exponentialRampToValueAtTime(0.001, start + 0.34);
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    o1.type = "sine"; o2.type = "triangle"; g2.gain.value = 0.25;
    o1.frequency.setValueAtTime(freq, start); o2.frequency.setValueAtTime(freq * 2, start);
    o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(ctx.destination);
    o1.start(start); o2.start(start); o1.stop(start + 0.36); o2.stop(start + 0.36);
  });
}

function getAudioCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
  const Ctor = w.AudioContext ?? w.webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedCtx) sharedCtx = new Ctor();
  if (sharedCtx.state === "suspended") void sharedCtx.resume();
  return sharedCtx;
}

export function resolveAutoVoice(studio?: StudioRecipeExtension): PlayableVoice {
  if (!studio) return "water";
  if (studio.mode === "special") {
    if (studio.specialId.startsWith("xmas-")) return "jingle";
    if (studio.specialId === "bubble-pop") return "bubble";
    if (studio.specialId === "mecha-funnels") return "zap";
    if (studio.specialId === "blade-slash" || studio.specialId === "firework-spark") return "bamboo";
    if (studio.specialId === "cursor-bumper") return "water";
    return "chime";
  }
  const hit = studio.hitEffectId ?? "hit-ripple";
  if (hit.startsWith("hit-xmas-") || studio.dynamicId.startsWith("xmas-") || studio.petId?.startsWith("xmas-")) return "jingle";
  if (hit === "hit-woodfish") return "woodfish";
  if (hit === "hit-pulse-gear") return "switch";
  if (hit === "hit-electro-arc") return "zap";
  if (hit === "hit-sakura-gold" || hit === "hit-heart-pop" || hit === "hit-rune-stamp" || hit === "hit-firefly-burst") return "chime";
  if (hit === "hit-ink-splash") return "bamboo";
  if (hit === "hit-frost-shatter") return "chime";
  return "water";
}

export function playMouseSound(
  voice: SoundVoiceId,
  volume: number,
  trigger: SoundTrigger,
  studio?: StudioRecipeExtension,
): void {
  if (voice === "none" || volume <= 0.01) return;
  const nowPerf = typeof performance !== "undefined" ? performance.now() : Date.now();
  if (trigger === "wheel") {
    const cd = studio?.mode === "pet" ? 130 : 65;
    if (nowPerf - lastWheelSoundMs < cd) return;
    lastWheelSoundMs = nowPerf;
  } else if (trigger === "special") {
    if (nowPerf - lastSpecialSoundMs < 55) return;
    lastSpecialSoundMs = nowPerf;
  }

  const ctx = getAudioCtx();
  if (!ctx) return;

  const volMul = trigger === "wheel" ? 0.35 : trigger === "charge" ? 1.3 : trigger === "special" ? 0.8 : 0.9;
  const peak = Math.min(0.45, Math.max(0.01, volume * 0.35 * volMul));

  if (studio?.mode === "pet" && voice === "auto") {
    const trait = getPetTrait(studio.petId ?? "p-calico-cat");
    playPetArchetypeSound(ctx, trait.archetype, trigger, peak);
    return;
  }

  const actual: PlayableVoice = voice === "auto" ? resolveAutoVoice(studio) : voice;
  const now = ctx.currentTime;
  const pitch = trigger === "right" ? 1.18 : trigger === "charge" ? 1.32 : trigger === "wheel" ? 1.45 : 1;

  const gain = ctx.createGain();
  gain.connect(ctx.destination);
  const osc = ctx.createOscillator();

  if (actual === "woodfish") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(440 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(290 * pitch, now + 0.09);
    gain.gain.setValueAtTime(peak, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain); osc.start(now); osc.stop(now + 0.15);
  } else if (actual === "water") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(480 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(1020 * pitch, now + 0.085);
    gain.gain.setValueAtTime(peak * 0.85, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain); osc.start(now); osc.stop(now + 0.12);
  } else if (actual === "switch") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(320 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.038);
    gain.gain.setValueAtTime(peak * 1.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(gain); osc.start(now); osc.stop(now + 0.05);
  } else if (actual === "bamboo") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(720 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(580 * pitch, now + 0.055);
    gain.gain.setValueAtTime(peak * 0.9, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    osc.connect(gain); osc.start(now); osc.stop(now + 0.08);
  } else if (actual === "chime") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(1120 * pitch, now);
    gain.gain.setValueAtTime(peak * 0.65, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain); osc.start(now); osc.stop(now + 0.25);
  } else if (actual === "bubble") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(240 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(640 * pitch, now + 0.055);
    gain.gain.setValueAtTime(peak * 0.9, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(gain); osc.start(now); osc.stop(now + 0.07);
  } else if (actual === "jingle" || actual === "merry" || actual === "silent") {
    const notes = XMAS_MELODIES[actual];
    const baseFreq = notes[jingleStep++ % notes.length]! * (trigger === "wheel" ? 1.25 : 1);
    osc.type = "sine";
    osc.frequency.setValueAtTime(baseFreq, now);
    gain.gain.setValueAtTime(peak * 0.85, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    osc.connect(gain); osc.start(now); osc.stop(now + 0.38);
    const overtone = ctx.createOscillator();
    const overGain = ctx.createGain();
    overtone.type = "triangle";
    overtone.frequency.setValueAtTime(baseFreq * 2.0, now);
    overGain.gain.setValueAtTime(peak * 0.28, now);
    overGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    overtone.connect(overGain); overGain.connect(ctx.destination);
    overtone.start(now); overtone.stop(now + 0.18);
  } else {
    osc.type = "sawtooth";
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1400;
    osc.frequency.setValueAtTime(920 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.06);
    gain.gain.setValueAtTime(peak * 0.55, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(filter); filter.connect(gain); osc.start(now); osc.stop(now + 0.075);
  }
}
