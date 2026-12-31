// The sound of a putt dropping, made in the browser. No audio file to load.
// Browsers only allow sound after a tap, so unlockSound() runs on the button
// that starts the search.

const MUTE = "tourit-sound-off";
let ctx: AudioContext | null = null;

export const soundOn = () => { try { return localStorage.getItem(MUTE) !== "1"; } catch { return true; } };
export const setSoundOn = (on: boolean) => { try { if (on) localStorage.removeItem(MUTE); else localStorage.setItem(MUTE, "1"); } catch {} };

export function unlockSound() {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
  } catch {}
}

/** One knock of the ball against the plastic cup. */
function knock(c: BaseAudioContext, out: AudioNode, at: number, level: number, pitch: number) {
  // The hard click of the ball itself.
  const len = Math.floor(c.sampleRate * 0.012);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
  const click = c.createBufferSource();
  click.buffer = buf;
  const band = c.createBiquadFilter();
  band.type = "bandpass"; band.frequency.value = pitch * 3.4; band.Q.value = 1.1;
  const cg = c.createGain();
  cg.gain.value = level * 0.9;
  click.connect(band).connect(cg).connect(out);
  click.start(at);
  // The hollow ring of the cup.
  for (const [mult, amt, decay] of [[1, 0.55, 0.11], [2.32, 0.24, 0.06], [3.87, 0.1, 0.035]]) {
    const o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(pitch * mult * 1.06, at);
    o.frequency.exponentialRampToValueAtTime(pitch * mult, at + 0.03);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(level * amt, at + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, at + decay);
    o.connect(g).connect(out);
    o.start(at); o.stop(at + decay + 0.02);
  }
}

/** Drop, then the rattle as it settles. Exported for tests. */
export function cupSound(c: BaseAudioContext, at: number) {
  const out = c.createGain();
  out.gain.value = 0.8;
  out.connect(c.destination);
  const hits: [number, number, number][] = [[0, 1, 560], [0.105, 0.62, 640], [0.19, 0.42, 600], [0.252, 0.27, 670], [0.298, 0.17, 630], [0.332, 0.1, 690], [0.358, 0.06, 650]];
  for (const [t, level, pitch] of hits) knock(c, out, at + t, level, pitch);
}

export function playCup() {
  if (!soundOn()) return;
  unlockSound();
  if (ctx?.state === "running") cupSound(ctx, ctx.currentTime + 0.01);
}
