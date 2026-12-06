import type { PetVoiceArchetype } from "../presets/vault-pet-traits";

export type PetSoundTrigger = "left" | "right" | "charge" | "wheel" | "special";

function tone(
  ctx: AudioContext,
  type: OscillatorType,
  f0: number,
  f1: number,
  start: number,
  dur: number,
  vol: number,
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(60, f0), start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(60, f1), start + dur);
  gain.gain.setValueAtTime(0.001, start);
  gain.gain.linearRampToValueAtTime(vol, start + Math.min(0.014, dur * 0.2));
  gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + dur + 0.01);
}

export function playPetArchetypeSound(
  ctx: AudioContext,
  archetype: PetVoiceArchetype,
  trigger: PetSoundTrigger,
  peak: number,
): void {
  const now = ctx.currentTime;
  const mul = trigger === "right" ? 1.15 : trigger === "wheel" ? 1.32 : trigger === "charge" ? 1.24 : 1;
  const vol = Math.min(0.42, peak);

  if (archetype === "cat") {
    // Soft rising-then-falling "Meow~"
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    const base = 540 * mul;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.48, now + 0.055);
    osc.frequency.exponentialRampToValueAtTime(base * 0.92, now + 0.16);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol * 0.9, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  } else if (archetype === "dog") {
    // Crisp playful double "Woof! Woof!"
    tone(ctx, "triangle", 360 * mul, 230 * mul, now, 0.055, vol * 0.95);
    if (trigger !== "wheel") {
      tone(ctx, "triangle", 430 * mul, 260 * mul, now + 0.07, 0.06, vol * 0.8);
    }
  } else if (archetype === "jelly") {
    // Springy "Boing~"
    tone(ctx, "sine", 280 * mul, 780 * mul, now, 0.07, vol * 0.95);
    tone(ctx, "sine", 760 * mul, 420 * mul, now + 0.065, 0.075, vol * 0.65);
  } else if (archetype === "girl") {
    // Bright pastel bell interval (C6 -> E6)
    tone(ctx, "sine", 1046 * mul, 1046 * mul, now, 0.11, vol * 0.65);
    tone(ctx, "sine", 1318 * mul, 1340 * mul, now + 0.045, 0.14, vol * 0.55);
  } else if (archetype === "martial") {
    // Crisp wind slice "Shing!"
    tone(ctx, "sawtooth", 1200 * mul, 320 * mul, now, 0.05, vol * 0.45);
    tone(ctx, "sine", 1680 * mul, 1420 * mul, now + 0.02, 0.09, vol * 0.4);
  } else if (archetype === "cyber") {
    // Retro sci-fi "Bip-boop"
    tone(ctx, "square", 620 * mul, 1180 * mul, now, 0.045, vol * 0.35);
    tone(ctx, "sine", 980 * mul, 740 * mul, now + 0.05, 0.06, vol * 0.45);
  } else if (archetype === "festive") {
    // Lucky pentatonic coin-chime
    tone(ctx, "sine", 784 * mul, 784 * mul, now, 0.1, vol * 0.75);
    tone(ctx, "sine", 1175 * mul, 1175 * mul, now + 0.055, 0.16, vol * 0.7);
  } else {
    // Spirit "Woo~" with soft vibrato
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(520 * mul, now);
    osc.frequency.exponentialRampToValueAtTime(380 * mul, now + 0.19);
    lfo.frequency.value = 14;
    lfoGain.gain.value = 28;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol * 0.75, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    lfo.start(now);
    osc.start(now);
    lfo.stop(now + 0.21);
    osc.stop(now + 0.21);
  }
}
