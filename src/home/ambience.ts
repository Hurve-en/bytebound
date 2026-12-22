export function createAmbience() {
  let audio: AudioContext | undefined;
  let wind: BiquadFilterNode | undefined;
  function stop() {
    void audio?.close();
    audio = undefined;
    wind = undefined;
  }
  function start() {
    if (!window.AudioContext) return false;
    try {
      audio = new AudioContext();
      const buffer = audio.createBuffer(
        1,
        audio.sampleRate * 4,
        audio.sampleRate,
      );
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++)
        samples[i] = Math.random() * 2 - 1;
      const source = audio.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      wind = audio.createBiquadFilter();
      wind.type = "lowpass";
      const volume = audio.createGain();
      volume.gain.value = 0;
      volume.gain.linearRampToValueAtTime(0.085, audio.currentTime + 0.6);
      source.connect(wind).connect(volume).connect(audio.destination);
      source.start();
      void audio.resume();
      return true;
    } catch {
      stop();
      return false;
    }
  }
  return {
    stop,
    start,
    change(outside: boolean) {
      if (wind && audio)
        wind.frequency.setTargetAtTime(
          outside ? 1450 : 490,
          audio.currentTime,
          0.2,
        );
    },
    visibility() {
      if (document.hidden) void audio?.suspend();
      else void audio?.resume();
    },
  };
}
