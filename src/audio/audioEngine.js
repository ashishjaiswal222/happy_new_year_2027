import * as Tone from 'tone';
import { assetUrl } from '../utils/assets.js';

/**
 * Original warm retro-style music engine (Tone.js) + handcrafted SFX.
 * Zero copyrighted audio. Optionally overridden by config.music.mp3Url.
 */
export function createAudioEngine(musicConfig) {
  let initialized = false;
  let started = false;
  let muted = false;
  let pausedByVisibility = false;
  let mp3Audio = null;

  // Tone graph refs
  let masterBus = null;
  let musicBus = null;
  let sfxBus = null;
  let pianoSynth = null;
  let bassSynth = null;
  let brushSynth = null;
  let hatSynth = null;
  let crackleNode = null;
  let chimeSynth = null;
  let bellSynth = null;
  let noiseBurst = null;
  let popSynth = null;
  let thudSynth = null;
  let sequenceRefs = [];

  const listeners = new Set();

  function emit() {
    const state = { initialized, started, muted };
    listeners.forEach((fn) => fn(state));
  }

  function applyMuteState() {
    if (mp3Audio) {
      mp3Audio.muted = muted;
      if (muted || pausedByVisibility) {
        mp3Audio.pause();
      } else if (started) {
        mp3Audio.play().catch(() => {});
      }
    }
    if (masterBus) {
      masterBus.mute = muted;
    }
  }

  async function initGraph() {
    if (initialized) return;
    initialized = true;

    masterBus = new Tone.Volume(0).toDestination();
    musicBus = new Tone.Volume(musicConfig.volumeDb ?? -10).connect(masterBus);
    sfxBus = new Tone.Volume(musicConfig.sfxVolumeDb ?? -6).connect(masterBus);

    // Warm reverb & gentle stereo chorus for nostalgic electric piano shimmer
    const reverb = new Tone.Reverb({ decay: 2.8, wet: 0.34 }).connect(musicBus);
    const sfxReverb = new Tone.Reverb({ decay: 2.4, wet: 0.3 }).connect(sfxBus);
    const chorus = new Tone.Chorus({ frequency: 1.4, delayTime: 3.5, depth: 0.45, wet: 0.35 }).start();
    const lpFilter = new Tone.Filter({ frequency: 1950, type: 'lowpass', rolloff: -12 }).connect(reverb);
    chorus.connect(lpFilter);

    // Soft retro electric piano (Rhodes vibe)
    pianoSynth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.03, decay: 0.75, sustain: 0.28, release: 1.8 },
    }).connect(chorus);
    pianoSynth.volume.value = -5;

    // Gentle rounded bass
    bassSynth = new Tone.MonoSynth({
      oscillator: { type: 'sine' },
      filter: { Q: 1.5, type: 'lowpass', rolloff: -12 },
      envelope: { attack: 0.04, decay: 0.35, sustain: 0.45, release: 0.9 },
    }).connect(lpFilter);
    bassSynth.volume.value = -6;

    // Soft brushed snare / rim feel
    const brushFilter = new Tone.Filter({ frequency: 1450, type: 'bandpass', Q: 0.9 }).connect(reverb);
    brushSynth = new Tone.NoiseSynth({
      noise: { type: 'pink' },
      envelope: { attack: 0.015, decay: 0.14, sustain: 0.0, release: 0.08 },
    }).connect(brushFilter);
    brushSynth.volume.value = -19;

    // Light swung hi-hat brush
    const hatFilter = new Tone.Filter({ frequency: 4800, type: 'highpass' }).connect(musicBus);
    hatSynth = new Tone.NoiseSynth({
      noise: { type: 'white' },
      envelope: { attack: 0.005, decay: 0.045, sustain: 0.0, release: 0.03 },
    }).connect(hatFilter);
    hatSynth.volume.value = -27;

    // Subtle warm vinyl crackle bed
    if (musicConfig.vinylCrackle !== false) {
      const crackleFilter = new Tone.Filter({ frequency: 2400, type: 'bandpass', Q: 0.8 }).connect(musicBus);
      crackleNode = new Tone.Noise('brown');
      const crackleGain = new Tone.Volume(-34).connect(crackleFilter);
      crackleNode.connect(crackleGain);
    }

    // SFX instruments
    chimeSynth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'sine' },
      envelope: { attack: 0.01, decay: 0.45, sustain: 0.12, release: 1.3 },
    }).connect(sfxReverb);
    chimeSynth.volume.value = -4;

    bellSynth = new Tone.MetalSynth({
      frequency: 1180,
      envelope: { attack: 0.002, decay: 0.48, release: 0.35 },
      harmonicity: 5.1,
      modulationIndex: 18,
      resonance: 3400,
      octaves: 1.1,
    }).connect(sfxReverb);
    bellSynth.volume.value = -19;

    const whooshFilter = new Tone.Filter({ frequency: 900, type: 'bandpass', Q: 1.2 }).connect(sfxReverb);
    noiseBurst = new Tone.NoiseSynth({
      noise: { type: 'pink' },
      envelope: { attack: 0.02, decay: 0.28, sustain: 0, release: 0.18 },
    }).connect(whooshFilter);
    noiseBurst.volume.value = -12;

    popSynth = new Tone.MembraneSynth({
      pitchDecay: 0.035,
      octaves: 4,
      oscillator: { type: 'sine' },
      envelope: { attack: 0.002, decay: 0.12, sustain: 0, release: 0.06 },
    }).connect(sfxBus);
    popSynth.volume.value = -8;

    thudSynth = new Tone.MembraneSynth({
      pitchDecay: 0.06,
      octaves: 2.5,
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.003, decay: 0.22, sustain: 0, release: 0.12 },
    }).connect(sfxBus);
    thudSynth.volume.value = -10;

    // Optional MP3 override for background music loop
    if (musicConfig.mp3Url) {
      mp3Audio = new Audio(assetUrl(musicConfig.mp3Url));
      mp3Audio.loop = true;
      mp3Audio.volume = 0.6;
      return;
    }

    // Compose original warm retro progression (Fmaj7 → Dm7 → Gm7 → C9)
    const transport = Tone.getTransport();
    transport.bpm.value = musicConfig.bpm ?? 78;
    transport.swing = 0.22;
    transport.swingSubdivision = '8n';

    const chords = [
      { time: '0:0:0', notes: ['F3', 'A3', 'C4', 'E4'], dur: '2n.' },
      { time: '0:3:0', notes: ['E4', 'G4', 'A4'], dur: '4n' },
      { time: '1:0:0', notes: ['D3', 'F3', 'A3', 'C4'], dur: '2n.' },
      { time: '1:3:0', notes: ['C4', 'F4'], dur: '4n' },
      { time: '2:0:0', notes: ['G3', 'Bb3', 'D4', 'F4'], dur: '2n.' },
      { time: '2:3:0', notes: ['D4', 'G4', 'A4'], dur: '4n' },
      { time: '3:0:0', notes: ['C3', 'E3', 'Bb3', 'D4'], dur: '2n' },
      { time: '3:2:0', notes: ['E4', 'G4', 'C5'], dur: '4n' },
    ];

    const pianoPart = new Tone.Part((time, value) => {
      pianoSynth.triggerAttackRelease(value.notes, value.dur, time, 0.42);
    }, chords);
    pianoPart.loop = true;
    pianoPart.loopEnd = '4m';
    pianoPart.start(0);

    // Gentle top melody phrases every loop
    const melodyNotes = [
      { time: '0:1:2', note: 'C5', dur: '4n' },
      { time: '0:2:2', note: 'A4', dur: '8n' },
      { time: '1:1:0', note: 'A4', dur: '4n.' },
      { time: '1:2:2', note: 'F4', dur: '4n' },
      { time: '2:1:0', note: 'Bb4', dur: '4n' },
      { time: '2:2:2', note: 'A4', dur: '8n' },
      { time: '2:3:2', note: 'G4', dur: '8n' },
      { time: '3:0:2', note: 'G4', dur: '2n' },
    ];
    const melodyPart = new Tone.Part((time, value) => {
      pianoSynth.triggerAttackRelease(value.note, value.dur, time, 0.24);
    }, melodyNotes);
    melodyPart.loop = true;
    melodyPart.loopEnd = '4m';
    melodyPart.start(0);

    const bassLine = [
      { time: '0:0:0', note: 'F2', dur: '2n' },
      { time: '0:2:2', note: 'C3', dur: '4n' },
      { time: '1:0:0', note: 'D2', dur: '2n' },
      { time: '1:2:2', note: 'A2', dur: '4n' },
      { time: '2:0:0', note: 'G2', dur: '2n' },
      { time: '2:2:2', note: 'D3', dur: '4n' },
      { time: '3:0:0', note: 'C2', dur: '2n' },
      { time: '3:2:2', note: 'G2', dur: '4n' },
    ];
    const bassPart = new Tone.Part((time, value) => {
      bassSynth.triggerAttackRelease(value.note, value.dur, time, 0.55);
    }, bassLine);
    bassPart.loop = true;
    bassPart.loopEnd = '4m';
    bassPart.start(0);

    const brushLoop = new Tone.Loop((time) => {
      brushSynth.triggerAttackRelease('8n', time);
    }, '2n');
    brushLoop.start('0:1:0');

    const hatLoop = new Tone.Loop((time) => {
      hatSynth.triggerAttackRelease('16n', time);
    }, '4n');
    hatLoop.start(0);

    sequenceRefs = [pianoPart, melodyPart, bassPart, brushLoop, hatLoop];
    applyMuteState();
  }

  async function start() {
    if (!musicConfig.enabled) return;
    try {
      await Tone.start();
      await initGraph();
      started = true;
      pausedByVisibility = false;
      if (mp3Audio) {
        if (!muted) await mp3Audio.play().catch(() => {});
      } else {
        if (crackleNode && crackleNode.state !== 'started') {
          crackleNode.start();
        }
        Tone.getTransport().start();
      }
      applyMuteState();
      emit();
    } catch {
      // Browser blocked autoplay — silently remain ready for next tap
    }
  }

  function toggleMute() {
    muted = !muted;
    applyMuteState();
    emit();
    return muted;
  }

  function handleVisibilityChange() {
    if (!started) return;
    if (document.hidden) {
      pausedByVisibility = true;
      if (mp3Audio) {
        mp3Audio.pause();
      } else {
        Tone.getTransport().pause();
        if (crackleNode && crackleNode.state === 'started') crackleNode.stop();
      }
    } else {
      pausedByVisibility = false;
      if (!muted) {
        if (mp3Audio) {
          mp3Audio.play().catch(() => {});
        } else {
          if (crackleNode && crackleNode.state !== 'started') crackleNode.start();
          Tone.getTransport().start();
        }
      }
    }
  }

  document.addEventListener('visibilitychange', handleVisibilityChange);

  function readyForSfx() {
    return initialized && started && !muted && !document.hidden;
  }

  // ---- Best-in-class curated interaction SFX ----
  const sfx = {
    waxSealBreak() {
      if (!readyForSfx()) return;
      const now = Tone.now();
      noiseBurst?.triggerAttackRelease('16n', now, 0.9);
      thudSynth?.triggerAttackRelease('G1', '8n', now + 0.02, 0.65);
    },
    envelopeOpen() {
      if (!readyForSfx()) return;
      const now = Tone.now();
      ['F4', 'A4', 'C5', 'E5', 'G5'].forEach((n, i) => {
        chimeSynth?.triggerAttackRelease(n, '4n', now + 0.14 + i * 0.075, 0.36);
      });
    },
    countdownTick(isFinalFive = false) {
      if (!readyForSfx()) return;
      const now = Tone.now();
      if (isFinalFive) {
        popSynth?.triggerAttackRelease('C5', '32n', now, 0.42);
      }
    },
    midnightFanfare() {
      if (!readyForSfx()) return;
      const now = Tone.now();
      thudSynth?.triggerAttackRelease('C2', '4n', now, 0.72);
      noiseBurst?.triggerAttackRelease('4n', now, 0.75);
      ['C4', 'E4', 'G4', 'B4', 'C5', 'E5', 'G5'].forEach((n, i) => {
        chimeSynth?.triggerAttackRelease(n, '2n', now + i * 0.06, 0.42);
      });
      bellSynth?.triggerAttackRelease('E6', '8n', now + 0.25, 0.25);
    },
    firework() {
      if (!readyForSfx()) return;
      const now = Tone.now();
      noiseBurst?.triggerAttackRelease('8n', now, 0.42);
      thudSynth?.triggerAttackRelease('F1', '8n', now + 0.16, 0.42);
      const sparkles = ['A5', 'C6', 'E6', 'G6'];
      chimeSynth?.triggerAttackRelease(
        sparkles[Math.floor(Math.random() * sparkles.length)],
        '16n',
        now + 0.18,
        0.18
      );
    },
    bubblePop() {
      if (!readyForSfx()) return;
      const now = Tone.now();
      const pitch = ['G4', 'A4', 'C5', 'D5', 'E5'][Math.floor(Math.random() * 5)];
      popSynth?.triggerAttackRelease(pitch, '32n', now, 0.55);
      chimeSynth?.triggerAttackRelease('G6', '32n', now + 0.025, 0.16);
    },
    wishDrop() {
      if (!readyForSfx()) return;
      const now = Tone.now();
      noiseBurst?.triggerAttackRelease('16n', now, 0.35);
      ['A4', 'C5', 'E5'].forEach((n, i) => {
        chimeSynth?.triggerAttackRelease(n, '8n', now + 0.18 + i * 0.06, 0.3);
      });
      bellSynth?.triggerAttackRelease('C6', '16n', now + 0.44, 0.28);
    },
    softClick() {
      if (!readyForSfx()) return;
      popSynth?.triggerAttackRelease('E4', '32n', Tone.now(), 0.26);
    },
    pdfReady() {
      if (!readyForSfx()) return;
      const now = Tone.now();
      ['F4', 'A4', 'C5', 'F5', 'A5'].forEach((n, i) => {
        chimeSynth?.triggerAttackRelease(n, '4n', now + i * 0.08, 0.34);
      });
    },
    replay() {
      if (!readyForSfx()) return;
      const now = Tone.now();
      ['G5', 'E5', 'C5', 'A4', 'F4'].forEach((n, i) => {
        chimeSynth?.triggerAttackRelease(n, '8n', now + i * 0.065, 0.28);
      });
    },
  };

  function destroy() {
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    sequenceRefs.forEach((s) => s.dispose?.());
    if (mp3Audio) mp3Audio.pause();
    try {
      if (crackleNode && crackleNode.state === 'started') crackleNode.stop();
      Tone.getTransport().stop();
    } catch {
      // Ignore cleanup errors
    }
  }

  return {
    start,
    toggleMute,
    isMuted: () => muted,
    isStarted: () => started,
    onChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    sfx,
    destroy,
  };
}
