export function createAudio({ state, $ }) {
  // All motifs use the same short pickup. The response changes with the achievement.
  let audio;
  const motifs = {
    promotion: [64, 71, 76, 80, 83, 88, 83, 88, 92, 95],
    correct: [76, 83, 88],
    hidden: [76, 83, 88, 92],
    three: [76, 83, 85, 88],
    five: [76, 83, 88, 87, 92],
    ten: [76, 83, 88, 92, 95, 100],
    recovery: [76, 83, 81, 85],
    error: [55, 52],
    level: [76, 83, 88, 92, 95, 92, 100],
    topic: [76, 83, 88, 85, 92, 95, 100],
    badge: [76, 83, 92, 95],
    goal: [76, 83, 85, 88, 92],
  };
  let soundBus, activeChime;
  function soundInit() {
    try {
      if (!audio || audio.state === "closed")
        audio = new (window.AudioContext || window.webkitAudioContext)();
      if (
        audio.state === "suspended" &&
        typeof audio.startRendering !== "function"
      )
        audio.resume().catch(() => {});
      if (soundBus?.context !== audio) {
        soundBus = audio.createGain();
        soundBus.connect(audio.destination);
        activeChime = null;
      }
    } catch {}
  }
  function playSound(kind, preview = false, bonus = false) {
    if ((!preview && !state.sound) || state.game.volume <= 0) return;
    try {
      soundInit();
      if (!audio || soundBus?.context !== audio) return;
      const notes = motifs[kind] || motifs.correct,
        low = kind === "error",
        t = audio.currentTime + 0.005;
      const group = audio.createGain();
      if (activeChime) {
        const prev = activeChime.gain;
        prev.cancelScheduledValues(t);
        prev.setTargetAtTime(0, t, 0.009);
      }
      activeChime = group;
      group.gain.value = state.game.volume;
      group.connect(soundBus);
      let pending = 0;
      function hit(m, offset, len, amp, shape = "sine", bend = 1) {
        const osc = audio.createOscillator(),
          env = audio.createGain(),
          start = t + offset;
        const hz = 440 * Math.pow(2, (m - 69) / 12);
        osc.type = shape;
        osc.frequency.setValueAtTime(hz * bend, start);
        osc.frequency.exponentialRampToValueAtTime(hz, start + 0.023);
        env.gain.setValueAtTime(0, start);
        env.gain.linearRampToValueAtTime(amp, start + 0.004);
        env.gain.exponentialRampToValueAtTime(0.00005, start + len);
        osc.connect(env).connect(group);
        pending++;
        osc.onended = () => {
          osc.disconnect();
          env.disconnect();
          if (!--pending) {
            group.disconnect();
            if (activeChime === group) activeChime = null;
          }
        };
        osc.start(start);
        osc.stop(start + len + 0.005);
      }
      if (kind.startsWith("byte-")) {
        const phrase = {
          "byte-wave": [76, 81],
          "byte-think": [71, 67],
          "byte-cheer": [72, 79, 84],
          "byte-curious": [74, 71, 78],
          "byte-voice-0": [74],
          "byte-voice-1": [79, 76],
          "byte-voice-2": [76],
        }[kind] ?? [72, 76];
        const volume = kind.includes("voice") ? 0.045 : 0.075;
        phrase.forEach((pitch, i) => {
          const offset = i * 0.071;
          hit(pitch, offset, 0.1, volume, "sine", i % 2 ? 1.16 : 0.76);
          hit(pitch - 12, offset, 0.066, volume * 0.38, "triangle", 1.12);
          hit(pitch + 12, offset, 0.045, volume * 0.15, "sine", 0.8);
        });
        return;
      }
      if (low) {
        hit(55, 0, 0.12, 0.155, "triangle", 1.12);
        hit(52, 0.072, 0.15, 0.13, "sine", 1.05);
        return;
      }
      // Warm bass pluck, square-wave arcade attack, and a soft glassy tail.
      hit(52, 0, 0.235, 0.22, "triangle", 1.48);
      hit(64, 0.015, 0.185, 0.1);
      const step =
        kind === "promotion" ? 0.074 : notes.length <= 4 ? 0.065 : 0.053;
      notes.forEach((m, i) => {
        const at = i * step,
          last = i === notes.length - 1;
        hit(m, at, last ? 0.25 : 0.136, 0.215, "sine", 0.982);
        hit(m - 12, at, last ? 0.135 : 0.085, 0.065, "square");
        hit(m + 12, at + 0.002, 0.068, 0.042, "sine", 1.013);
        if (last) hit(m - 12, at + 0.055, 0.217, 0.085, "triangle");
      });
      if (kind === "promotion") {
        // Resolve the rising arpeggio with a sustained E-major chord.
        for (const n of [64, 71, 80, 88])
          hit(n, step * (notes.length - 1), 0.54, 0.078, "triangle");
      }
      if (bonus || kind === "hidden") {
        const end = step * (notes.length - 1);
        hit(95, end + 0.045, 0.109, 0.088);
        hit(100, end + 0.095, 0.158, 0.063);
      }
    } catch {}
  }

  // Reuse short rendered taps. A keystroke never cancels the longer reward chime.
  let tapCache,
    tapStep = 0;
  function makeTap(ctx, kind) {
    const rate = ctx.sampleRate,
      space = kind === "space",
      erase = kind === "erase",
      enter = kind === "enter";
    const n = Math.ceil(rate * (enter ? 0.095 : 0.065)),
      buf = ctx.createBuffer(1, n, rate),
      samples = buf.getChannelData(0);
    const f = space ? 370 : erase ? 520 : enter ? 659 : 784;
    let seed = 347,
      noise = 0;
    for (let i = 0; i < n; i++) {
      const t = i / rate;
      seed = (seed * 16807) % 2147483647;
      const sample = seed / 1073741824 - 1;
      const click = (sample - noise) * Math.exp(-t * 540);
      noise = sample;
      const phase = 2 * Math.PI * f * (t + 0.00085 * (1 - Math.exp(-t * 520)));
      const tone =
        0.28 * Math.sin(phase) * Math.exp(-t * (enter ? 74 : 115)) +
        0.105 * Math.sin(phase * 2.014) * Math.exp(-t * 184) +
        0.14 * Math.sin(phase * 0.5) * Math.exp(-t * 91);
      samples[i] =
        Math.min(1, t * 3600) *
        Math.min(1, (n - i) / 64) *
        (tone + 0.126 * click);
    }
    return buf;
  }
  function tap(kind = "key", preview = false) {
    if (
      (!preview && (!state.sound || !state.game.taps)) ||
      !state.game.tapLevel ||
      !state.game.volume
    )
      return;
    try {
      soundInit();
      if (!soundBus || audio !== soundBus.context) return;
      if (tapCache?.ctx !== audio)
        tapCache = { ctx: audio, clips: {}, voices: [] };
      const clip = audio.createBufferSource(),
        gain = audio.createGain();
      clip.buffer = tapCache.clips[kind] ??= makeTap(audio, kind);
      clip.playbackRate.value =
        kind === "key"
          ? [1, 1.05946, 1, 0.94387, 1, 1.12246, 1, 0.94387][tapStep++ % 8]
          : 1;
      gain.gain.value = state.game.volume * state.game.tapLevel * 0.68;
      const voices = tapCache.voices;
      if (voices.length >= 4) voices.shift().stop();
      voices.push(clip);
      clip.connect(gain).connect(soundBus);
      clip.onended = () => {
        const i = voices.indexOf(clip);
        if (i >= 0) voices.splice(i, 1);
        clip.disconnect();
        gain.disconnect();
      };
      clip.start();
    } catch {}
  }

  // Decode only the selected track. Keep one player and resume at the last beat after interruptions.
  const tracksAudio = { chill: "/audio/chill.m4a", boost: "/audio/boost.m4a" };
  let player = null,
    musicJob = 0,
    musicUnlocked = false,
    cachedSong = null;
  const resumeAt = { chill: 0, boost: 0 };
  function stopMusic(fast = false) {
    const p = player;
    if (!p) return;
    player = null;
    const t = p.bus.context.currentTime;
    resumeAt[p.id] = (p.offset + Math.max(0, t - p.started)) % p.length;
    p.bus.gain.cancelScheduledValues(t);
    p.bus.gain.setTargetAtTime(0, t, fast ? 0.009 : 0.07);
    p.source.stop(t + (fast ? 0.06 : 0.45));
  }
  async function syncMusic() {
    const g = state.game,
      id = g.music;
    const active =
      state.sound &&
      id !== "off" &&
      g.musicVolume > 0 &&
      !document.hidden &&
      !document.querySelector("#cottage[open]");
    const ticket = ++musicJob;
    if (!active) {
      stopMusic(true);
      return;
    }
    if (!musicUnlocked && !navigator.userActivation?.isActive) return;
    musicUnlocked = true;
    try {
      soundInit();
      if (!audio) return;
      if (player?.id === id && player.source.context === audio) {
        player.bus.gain.setTargetAtTime(
          g.musicVolume,
          audio.currentTime,
          0.045,
        );
        return;
      }
      stopMusic();
      if (cachedSong?.id !== id || cachedSong.ctx !== audio) {
        cachedSong = {
          id,
          ctx: audio,
          buffer: fetch(tracksAudio[id])
            .then((r) => {
              if (!r.ok) throw Error("Missing track");
              return r.arrayBuffer();
            })
            .then((bytes) => audio.decodeAudioData(bytes)),
        };
      }
      const song = await cachedSong.buffer;
      if (ticket !== musicJob) return;
      const bus = audio.createGain(),
        source = audio.createBufferSource(),
        t = audio.currentTime;
      source.buffer = song;
      source.loop = true;
      source.connect(bus);
      bus.connect(audio.destination);
      bus.gain.setValueAtTime(0, t);
      bus.gain.setTargetAtTime(g.musicVolume, t, 0.12);
      source.onended = () => {
        source.disconnect();
        bus.disconnect();
      };
      const offset = resumeAt[id] % song.duration;
      source.start(t, offset);
      player = { id, source, bus, offset, length: song.duration, started: t };
    } catch (e) {
      if (ticket !== musicJob) return;
      cachedSong = null;
      console.warn("Music unavailable", e);
      if ($("music"))
        $("music").insertAdjacentText(
          "afterend",
          " Music could not start. Try opening this file in Chrome.",
        );
    }
  }
  function unlockMusic() {
    if (!musicUnlocked) {
      musicUnlocked = true;
      syncMusic();
    } else if (player && audio?.state === "suspended") soundInit();
  }
  document.addEventListener("pointerdown", unlockMusic, true);
  document.addEventListener("keydown", unlockMusic, true);
  document.addEventListener("visibilitychange", () => syncMusic());
  window.addEventListener("pagehide", () => {
    ++musicJob;
    stopMusic(true);
  });
  window.addEventListener("pageshow", () => {
    if (musicUnlocked) syncMusic();
  });

  return { playSound, syncMusic, tap, soundInit };
}
