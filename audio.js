/* ============================================================================
   0. WEB AUDIO API 8-BIT RETRO SOUND SYNTHESIZER (V3.2 - ZERO EXTERNAL FILES)
   ============================================================================ */
let audioCtx = null;

function ensureAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  const isHidden = typeof document !== "undefined" && document.hidden;
  if (audioCtx && audioCtx.state === "suspended" && !isHidden) {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, duration, type = "square", delay = 0, vol = 0.08, endFreq = null) {
  if (typeof state === "undefined" || !state || state.soundEnabled === false) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
  }
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

function playSFX(kind) {
  if (typeof state === "undefined" || !state || state.soundEnabled === false) return;
  if (kind === "click") {
    playTone(580, 0.05, "square", 0, 0.04, 720);
  } else if (kind === "hit") {
    playTone(190, 0.11, "sawtooth", 0, 0.09, 55);
  } else if (kind === "crit") {
    playTone(440, 0.07, "square", 0, 0.09, 680);
    playTone(880, 0.14, "sawtooth", 0.06, 0.10, 140);
  } else if (kind === "heal") {
    playTone(523.25, 0.09, "triangle", 0, 0.09);
    playTone(659.25, 0.09, "triangle", 0.07, 0.09);
    playTone(783.99, 0.16, "triangle", 0.14, 0.10);
  } else if (kind === "evo") {
    const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50];
    notes.forEach((n, i) => playTone(n, i === notes.length - 1 ? 0.28 : 0.08, "square", i * 0.07, 0.08));
  } else if (kind === "victory") {
    playTone(523.25, 0.10, "square", 0, 0.09);
    playTone(523.25, 0.10, "square", 0.11, 0.09);
    playTone(523.25, 0.10, "square", 0.22, 0.09);
    playTone(659.25, 0.16, "square", 0.34, 0.10);
    playTone(587.33, 0.14, "square", 0.51, 0.09);
    playTone(659.25, 0.14, "square", 0.66, 0.09);
    playTone(783.99, 0.32, "square", 0.81, 0.11);
  } else if (kind === "defeat") {
    playTone(392.00, 0.16, "sawtooth", 0, 0.09, 369.99);
    playTone(349.23, 0.16, "sawtooth", 0.18, 0.09, 329.63);
    playTone(311.13, 0.18, "sawtooth", 0.36, 0.09, 293.66);
    playTone(261.63, 0.42, "sawtooth", 0.56, 0.11, 130.81);
  } else if (kind === "door") {
    playTone(170, 0.055, "triangle", 0, 0.065, 110);
    playTone(250, 0.065, "triangle", 0.05, 0.055, 195);
  } else if (kind === "pause_open") {
    playTone(493.88, 0.055, "triangle", 0, 0.06, 554.37);
    playTone(659.25, 0.085, "triangle", 0.055, 0.065, 783.99);
  } else if (kind === "pause_close") {
    playTone(659.25, 0.055, "triangle", 0, 0.06, 587.33);
    playTone(440.00, 0.085, "triangle", 0.055, 0.055, 392.00);
  } else if (kind === "wakeup") {
    playTone(523.25, 0.11, "sine", 0, 0.075);
    playTone(659.25, 0.11, "sine", 0.10, 0.075);
    playTone(783.99, 0.12, "sine", 0.20, 0.08);
    playTone(1046.50, 0.24, "triangle", 0.31, 0.085);
  } else if (kind === "exit_gate") {
    playTone(392.00, 0.07, "triangle", 0, 0.065, 493.88);
    playTone(587.33, 0.13, "triangle", 0.065, 0.07, 783.99);
  }
}

function toggleSound() {
  if (typeof state === "undefined" || !state) return;
  state.soundEnabled = state.soundEnabled === false ? true : false;
  if (typeof saveGame === "function") saveGame();
  if (state.soundEnabled) {
    playSFX("heal");
    if (lastMusicOpts) {
      window.setMusicState(lastMusicOpts);
    }
  } else {
    stopMusic(true);
  }
  if (typeof showToast === "function") {
    showToast(state.soundEnabled ? "🔊 Son et musique activés" : "🔇 Son et musique coupés");
  }
}

/* ============================================================================
   1. MOTEUR DE BANDE-SON MUSICALE GENERATIVE (V1.0 - WEB AUDIO, ZERO FICHIER)
   BO cinematographique melancolique & epique : nappes lentes, cloches,
   basses profondes, arpeges discrets. Aucune melodie existante reproduite.
   Themes : 7 biomes + Boss + Dojo + Tour d'Eveil (paliers tous les 8 etages).
   ============================================================================ */

const MUSIC_TUNING = 440;
const MUSIC_SCALES = {
  aeolian:     [0, 2, 3, 5, 7, 8, 10],
  dorian:      [0, 2, 3, 5, 7, 9, 10],
  phrygian:    [0, 1, 3, 5, 7, 8, 10],
  harmonicMin: [0, 2, 3, 5, 7, 8, 11],
  lydian:      [0, 2, 4, 6, 7, 9, 11]
};

const MUSIC_THEMES = {
  prairie:    { root: 57, scale: "lydian",      bpm: 66,  energy: 0.30, pad: "triangle", bassEvery: 2, bellEvery: 4, arpChance: 0.12 },
  foret:      { root: 55, scale: "dorian",      bpm: 60,  energy: 0.25, pad: "sine",     bassEvery: 2, bellEvery: 3, arpChance: 0.10 },
  marais:     { root: 51, scale: "aeolian",     bpm: 56,  energy: 0.30, pad: "triangle", bassEvery: 2, bellEvery: 4, arpChance: 0.16 },
    desert:     { root: 52, scale: "phrygian",    bpm: 74,  energy: 0.48, pad: "triangle", bassEvery: 2, bellEvery: 3, arpChance: 0.28 },
  volcan:     { root: 50, scale: "phrygian",    bpm: 96,  energy: 0.75, pad: "sawtooth", bassEvery: 1, bellEvery: 6, arpChance: 0.45 },
  glacier:    { root: 62, scale: "aeolian",     bpm: 70,  energy: 0.40, pad: "sine",     bassEvery: 2, bellEvery: 2, arpChance: 0.22 },
  ruines:     { root: 52, scale: "phrygian",    bpm: 80,  energy: 0.55, pad: "triangle", bassEvery: 1, bellEvery: 5, arpChance: 0.30 },
  sanctuaire: { root: 59, scale: "lydian",      bpm: 72,  energy: 0.45, pad: "sine",     bassEvery: 2, bellEvery: 2, arpChance: 0.25 },
  abime:      { root: 45, scale: "harmonicMin", bpm: 100, energy: 0.85, pad: "sawtooth", bassEvery: 1, bellEvery: 6, arpChance: 0.55 },
  dojo:       { root: 57, scale: "dorian",      bpm: 118, energy: 0.70, pad: "square",   bassEvery: 1, bellEvery: 4, arpChance: 0.50 },
  boss:       { root: 47, scale: "harmonicMin", bpm: 108, energy: 0.90, pad: "sawtooth", bassEvery: 1, bellEvery: 3, arpChance: 0.55 },
  towerBase:  { root: 54, scale: "aeolian",     bpm: 74,  energy: 0.40, pad: "triangle", bassEvery: 2, bellEvery: 3, arpChance: 0.20 },
  village:    { root: 60, scale: "lydian",      bpm: 64,  energy: 0.22, pad: "sine",     bassEvery: 2, bellEvery: 4, arpChance: 0.18 },
  interior:   { root: 60, scale: "lydian",      bpm: 58,  energy: 0.15, pad: "sine",     bassEvery: 4, bellEvery: 6, arpChance: 0.10, gainScale: 0.72, filterCut: 520 }
};

const MUSIC_TOWER_TIERS = [
  { addRoot: 0, bpmAdd: 0,  pad: null,       extra: {} },
  { addRoot: 2, bpmAdd: 8,  pad: null,       extra: { bassEvery: 1, arpChance: 0.32, energy: 0.55 } },
  { addRoot: 3, bpmAdd: 16, pad: "sawtooth", extra: { bassEvery: 1, arpChance: 0.45, bellEvery: 2, energy: 0.70 } },
  { addRoot: 5, bpmAdd: 24, pad: "sawtooth", extra: { bassEvery: 1, arpChance: 0.60, bellEvery: 2, energy: 0.85 } }
];

let musicSession = null;
let lastMusicOpts = null;
let musicDucked = false;
const MUSIC_DUCK_FACTOR = 0.42;
const MUSIC_DUCK_RAMP_S = 0.14;

function musicMidiToFreq(midi) {
  return MUSIC_TUNING * Math.pow(2, (midi - 69) / 12);
}

function musicScaleNote(rootMidi, scaleName, degree) {
  const scale = MUSIC_SCALES[scaleName] || MUSIC_SCALES.aeolian;
  const len = scale.length;
  const oct = Math.floor(degree / len);
  const idx = ((degree % len) + len) % len;
  return rootMidi + oct * 12 + scale[idx];
}

function musicPadChord(rootMidi, scaleName, degree, size) {
  const count = size || 3;
  const notes = [];
  for (let i = 0; i < count; i++) notes.push(musicScaleNote(rootMidi, scaleName, degree + i * 2));
  return notes;
}

function musicNow() {
  const ctx = ensureAudioContext();
  return ctx ? ctx.currentTime : 0;
}

function musicVoicePad(freq, t, dur, type, vol, session) {
  const s = session || musicSession;
  if (!audioCtx || !s || !s.master) return;
  const ctx = audioCtx;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  osc.detune.setValueAtTime((Math.random() - 0.5) * 8, t);
  const cutStart = (s.theme && s.theme.filterCut) || 900;
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(cutStart, t);
  filter.frequency.linearRampToValueAtTime(Math.round(cutStart * 0.42), t + dur);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + Math.min(1.2, dur * 0.3));
  gain.gain.setValueAtTime(vol, t + dur * 0.6);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(s.master);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function musicVoicePluck(freq, t, dur, type, vol, session) {
  const s = session || musicSession;
  if (!audioCtx || !s || !s.master) return;
  const ctx = audioCtx;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain);
  gain.connect(s.master);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function musicVoiceBass(freq, t, dur, energy, session) {
  const s = session || musicSession;
  if (!audioCtx || !s || !s.master) return;
  const ctx = audioCtx;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.08 + energy * 0.05, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain);
  gain.connect(s.master);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function musicScheduleStep(session, step, t) {
  const th = session.theme;
  const stepsPerBeat = 4;
  const bar = 16;
  const beat = Math.floor(step / stepsPerBeat);
  const inBeat = step % stepsPerBeat;
  const stepDur = 60 / th.bpm / stepsPerBeat;
  const barIndex = Math.floor(step / bar);

  if (step % bar === 0) {
    const degrees = [0, 5, 2, 6];
    const chord = musicPadChord(th.root, th.scale, degrees[barIndex % degrees.length], 3);
    chord.forEach((n, i) => musicVoicePad(musicMidiToFreq(n), t, stepDur * bar * 1.05, th.pad, 0.045 - i * 0.008, session));
  }
  if (inBeat === 0 && beat % th.bassEvery === 0) {
    const bassDeg = [0, 0, 3, 4][barIndex % 4];
    musicVoiceBass(musicMidiToFreq(musicScaleNote(th.root - 12, th.scale, bassDeg)), t, stepDur * 3, th.energy, session);
  }
  if (step % th.bellEvery === 0 && Math.random() < 0.5 + th.energy * 0.4) {
    const deg = Math.floor(Math.random() * 8) + (Math.random() < 0.3 ? 7 : 0);
    musicVoicePluck(musicMidiToFreq(musicScaleNote(th.root + 12, th.scale, deg)), t, stepDur * 6, "sine", 0.03 + th.energy * 0.02, session);
  }
  if (inBeat === 2 && Math.random() < th.arpChance) {
    const deg = (step + barIndex) % 7;
    musicVoicePluck(musicMidiToFreq(musicScaleNote(th.root, th.scale, deg)), t, stepDur * 2, "triangle", 0.025 + th.energy * 0.025, session);
  }
  if (th.energy > 0.6 && (inBeat === 0 || (inBeat === 2 && th.energy > 0.8))) {
    musicVoicePluck(musicMidiToFreq(th.root - 24), t, stepDur, "square", 0.04, session);
  }
}

function musicTick() {
  const s = musicSession;
  if (!s) return;
  if (typeof state !== "undefined" && state && state.soundEnabled === false) {
    stopMusic(true);
    return;
  }
  if (typeof document !== "undefined" && document.hidden) {
    return;
  }
  const now = musicNow();
  if (!audioCtx || audioCtx.state === "suspended") return;
  if (s.nextTime < now - 0.5) {
    s.nextTime = now + 0.05;
  }
  const horizon = now + 0.6;
  const stepDur = 60 / s.theme.bpm / 4;
  let stepsScheduled = 0;
  const MAX_STEPS_PER_TICK = 16;
  while (s.nextTime < horizon && stepsScheduled < MAX_STEPS_PER_TICK) {
    musicScheduleStep(s, s.step, s.nextTime);
    s.step++;
    s.nextTime += stepDur;
    stepsScheduled++;
  }
}

function stopMusic(preserveContext) {
  if (preserveContext !== true) {
    lastMusicOpts = null;
  }
  if (!musicSession) return;
  clearInterval(musicSession.timer);
  try {
    if (audioCtx) {
      const m = musicSession.master;
      const f = musicSession.toneFilter;
      const d = musicSession.duckGain;
      m.gain.cancelScheduledValues(audioCtx.currentTime);
      m.gain.setValueAtTime(Math.max(m.gain.value, 0.001), audioCtx.currentTime);
      m.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.6);
      setTimeout(() => {
        try { m.disconnect(); } catch (e) {}
        try { if (f) f.disconnect(); } catch (e) {}
        try { if (d) d.disconnect(); } catch (e) {}
      }, 900);
    }
  } catch (e) {}
  musicSession = null;
}

function startMusicSession(sig, theme) {
  stopMusic(true);
  const ctx = ensureAudioContext();
  if (!ctx) return;
  const master = ctx.createGain();
  const targetGain = Math.max(0.05, 0.9 * (theme && theme.gainScale ? theme.gainScale : 1));
  master.gain.setValueAtTime(0.0001, ctx.currentTime);
  master.gain.exponentialRampToValueAtTime(targetGain, ctx.currentTime + 1.5);
  const duckGain = ctx.createGain();
  duckGain.gain.setValueAtTime(musicDucked ? MUSIC_DUCK_FACTOR : 1.0, ctx.currentTime);
  let toneFilter = null;
  if (theme && theme.filterCut) {
    toneFilter = ctx.createBiquadFilter();
    toneFilter.type = "lowpass";
    toneFilter.frequency.setValueAtTime(Math.max(600, theme.filterCut * 2.4), ctx.currentTime);
    master.connect(toneFilter);
    toneFilter.connect(duckGain);
  } else {
    master.connect(duckGain);
  }
  duckGain.connect(ctx.destination);
  musicSession = {
    key: sig,
    theme: theme,
    step: 0,
    nextTime: ctx.currentTime + 0.1,
    master: master,
    toneFilter: toneFilter,
    duckGain: duckGain,
    timer: null
  };
  musicSession.timer = setInterval(musicTick, 180);
}

function setMusicDucked(isDucked) {
  const next = Boolean(isDucked);
  const changed = next !== musicDucked;
  musicDucked = next;
  if (!changed) return;
  if (typeof state !== "undefined" && state && state.soundEnabled === false) return;
  if (typeof document !== "undefined" && document.hidden) return;
  if (!audioCtx || !musicSession || !musicSession.duckGain) return;
  try {
    const dg = musicSession.duckGain.gain;
    const now = audioCtx.currentTime;
    const target = next ? MUSIC_DUCK_FACTOR : 1.0;
    if (typeof dg.cancelScheduledValues === "function") dg.cancelScheduledValues(now);
    const cur = Number.isFinite(dg.value) ? Math.max(0.001, dg.value) : (next ? 1.0 : MUSIC_DUCK_FACTOR);
    if (typeof dg.setValueAtTime === "function") dg.setValueAtTime(cur, now);
    if (typeof dg.linearRampToValueAtTime === "function") {
      dg.linearRampToValueAtTime(target, now + MUSIC_DUCK_RAMP_S);
    } else {
      dg.value = target;
    }
  } catch (e) {}
}

function setMusicState(stateName, opts) {
  try {
    const o = typeof stateName === "string"
      ? Object.assign({}, opts && typeof opts === "object" ? opts : null, { biome: stateName })
      : (stateName ? Object.assign({}, stateName) : {});
    lastMusicOpts = o;
    if (typeof state !== "undefined" && state && state.soundEnabled === false) {
      stopMusic(true);
      return;
    }
    if (o.boss === true || o.isBoss === true || o.mode === "boss" || o.biome === "boss") {
      if (musicSession && musicSession.key === "boss") return;
      startMusicSession("boss", MUSIC_THEMES.boss);
      return;
    }
    if (o.mode === "tower") {
      const floor = Math.max(1, Math.floor(Number(o.floor) || 1));
      const tierIdx = Math.min(MUSIC_TOWER_TIERS.length - 1, Math.floor((floor - 1) / 8));
      const tier = MUSIC_TOWER_TIERS[tierIdx];
      const base = MUSIC_THEMES.towerBase;
      const theme = Object.assign({}, base, tier.extra, {
        root: base.root + tier.addRoot,
        bpm: base.bpm + tier.bpmAdd,
        pad: tier.pad || base.pad
      });
      const sig = "tower:" + tierIdx;
      if (musicSession && musicSession.key === sig) return;
      startMusicSession(sig, theme);
      return;
    }
    let themeKey = "prairie";
    if (o.mode === "dojo") themeKey = "dojo";
    else if (o.mode === "interior") themeKey = "interior";
    else if (o.mode === "village") themeKey = "village";
    else if (MUSIC_THEMES[o.biome]) themeKey = o.biome;
    if (musicSession && musicSession.key === themeKey) return;
    startMusicSession(themeKey, MUSIC_THEMES[themeKey]);
  } catch (e) {}
}

window.setMusicState = setMusicState;
window.setMusicDucked = setMusicDucked;
window.stopMusic = stopMusic;

document.addEventListener("pointerdown", () => {
  if (typeof document !== "undefined" && document.hidden) return;
  const soundOn = typeof state === "undefined" || !state || state.soundEnabled !== false;
  if (!soundOn) return;
  if (!audioCtx && !musicSession) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  if (musicSession) {
    musicSession.nextTime = Math.max(musicSession.nextTime, ctx.currentTime + 0.1);
  }
}, { passive: true });

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    if (audioCtx && audioCtx.state === "running") {
      audioCtx.suspend().catch(() => {});
    }
    return;
  }
  const soundOn = typeof state === "undefined" || !state || state.soundEnabled !== false;
  if (!soundOn) return;
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  if (musicSession && audioCtx) {
    musicSession.nextTime = audioCtx.currentTime + 0.15;
    if (musicSession.duckGain) {
      try {
        musicSession.duckGain.gain.setValueAtTime(musicDucked ? MUSIC_DUCK_FACTOR : 1.0, audioCtx.currentTime);
      } catch (e) {}
    }
  }
});
