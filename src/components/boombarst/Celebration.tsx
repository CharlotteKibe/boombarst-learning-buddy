import { useEffect } from "react";

/** A brief local sound: no recordings, network requests, or stored data. */
export function Celebration() {
  useEffect(() => {
    if (!("AudioContext" in window)) return;
    const context = new AudioContext();
    const play = async () => {
      try {
        await context.resume();
        if (context.state !== "running") return;
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.frequency.setValueAtTime(700, context.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(180, context.currentTime + 0.14);
        gain.gain.setValueAtTime(0.075, context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.18);
        oscillator.start();
        oscillator.stop(context.currentTime + 0.2);
      } catch { /* Devices may block sound before the child's first tap. */ }
    };
    void play();
    return () => { void context.close().catch(() => {}); };
  }, []);
  return <div className="celebration pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
    {Array.from({ length: 45 }, (_, index) => <i key={index} className={`confetti-piece confetti-colour-${index % 5} confetti-lane-${index % 9} confetti-time-${index % 5}`} />)}
  </div>;
}