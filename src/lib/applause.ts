/** A short, locally generated applause burst: no recordings or network requests. */
export function playApplause() {
  if (typeof window === "undefined" || !("AudioContext" in window)) return;
  const context = new AudioContext();

  const close = () => { void context.close().catch(() => {}); };
  const play = async () => {
    try {
      await context.resume();
      if (context.state !== "running") { close(); return; }

      const duration = 1.15;
      const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

      const source = context.createBufferSource();
      const filter = context.createBiquadFilter();
      const gain = context.createGain();
      source.buffer = buffer;
      filter.type = "bandpass";
      filter.frequency.value = 1500;
      filter.Q.value = 0.7;
      source.connect(filter);
      filter.connect(gain);
      gain.connect(context.destination);

      const now = context.currentTime;
      gain.gain.setValueAtTime(0.0001, now);
      for (const offset of [0, 0.09, 0.19, 0.31, 0.45, 0.62, 0.82]) {
        gain.gain.setValueAtTime(0.0001, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.075, now + offset + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.09);
      }
      source.onended = close;
      source.start(now);
      source.stop(now + duration);
    } catch {
      close();
    }
  };
  void play();
}
