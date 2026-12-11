import {useEffect, useRef, useState} from 'react';

// A locally synthesized music-box arrangement: no recording, download, or API.
// MIDI pitches, beat lengths. Change tempo or master volume below to personalize.
const melody = [
  [60,.75],[60,.25],[62,1],[60,1],[65,1],[64,2],
  [60,.75],[60,.25],[62,1],[60,1],[67,1],[65,2],
  [60,.75],[60,.25],[72,1],[69,1],[65,1],[64,1],[62,2],
  [70,.75],[70,.25],[69,1],[65,1],[67,1],[65,2]
];
const beatSeconds = .52;
const volume = .45;
const frequency = midi => 440 * 2 ** ((midi - 69) / 12);

export function makeBirthdayBuffer(context) {
  const duration = melody.reduce((sum, [,beats]) => sum + beats, 0) * beatSeconds + 3;
  const buffer = context.createBuffer(1, Math.ceil(duration * context.sampleRate), context.sampleRate);
  const samples = buffer.getChannelData(0);
  function note(midi, start, length, level, soft = false) {
    const hz = frequency(midi), offset = Math.round(start * context.sampleRate);
    const count = Math.min(Math.ceil(length * context.sampleRate), samples.length - offset);
    for (let i = 0; i < count; i++) {
      const t = i / context.sampleRate;
      const attack = Math.min(1, t / .012);
      const release = Math.min(1, (length - t) / .12);
      const decay = Math.exp(-t * (soft ? 1.6 : 3.6));
      const tone = Math.sin(2 * Math.PI * hz * t)
        + (soft ? .12 : .32) * Math.sin(4 * Math.PI * hz * t)
        + (soft ? 0 : .1) * Math.sin(6 * Math.PI * hz * t);
      samples[offset + i] += tone * attack * release * decay * level;
    }
  }
  let cursor = .15;
  melody.forEach(([midi, beats]) => {
    note(midi, cursor, Math.min(2, beats * beatSeconds + .5), .22);
    cursor += beats * beatSeconds;
  });
  // Soft broken chords underneath each phrase, with a quiet ending before looping.
  [[53,57,60],[53,57,60],[58,62,65],[48,52,55]].forEach((chord, phrase) => {
    const start = .15 + [0,6,12,19][phrase] * beatSeconds;
    chord.forEach((midi, i) => note(midi, start + i * .13, 2.7, .035, true));
  });
  return buffer;
}

export function useBirthdayMusic() {
  const engine = useRef(null), busy = useRef(false), mounted = useRef(true);
  const [playing, setPlaying] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      const audio = engine.current;
      if (audio) {
        audio.context.onstatechange = null;
        audio.source.stop();
        void audio.context.close().catch(() => {});
        engine.current = null;
      }
    };
  }, []);
  async function start() {
    if (busy.current) return;
    busy.current = true;
    try {
      if (!engine.current) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) { setUnavailable(true); return; }
        const context = new AudioContext();
        // Resume inside the envelope/button gesture for mobile autoplay policies.
        const resume = context.resume();
        const source = context.createBufferSource();
        const gain = context.createGain();
        gain.gain.value = volume;
        source.buffer = makeBirthdayBuffer(context);
        source.loop = true;
        source.connect(gain);
        gain.connect(context.destination);
        engine.current = {context, source};
        context.onstatechange = () => {
          if (mounted.current) setPlaying(context.state === 'running');
        };
        source.start();
        await resume;
      } else await engine.current.context.resume();
      if (mounted.current) setPlaying(engine.current.context.state === 'running');
    } catch {
      // Leave the control usable so a visitor can retry after a blocked gesture.
      if (mounted.current) setPlaying(false);
    } finally { busy.current = false; }
  }
  async function toggle() {
    if (busy.current) return;
    const audio = engine.current;
    if (audio?.context.state === 'running') {
      busy.current = true;
      try { await audio.context.suspend(); }
      finally {
        busy.current = false;
        if (mounted.current) setPlaying(audio.context.state === 'running');
      }
    } else await start();
  }
  return {playing, unavailable, start, toggle};
}
