import * as Tone from 'tone';
import { assetUrl } from '../utils/assets.js';

/**
 * Shared Cinematic Tone.js Audio Engine:
 * - Zero copyrighted audio by default (optional per-track mp3Url override in config.js).
 * - 3 rich, lush, original retro/cinematic instrumental loops with:
 *     warm stereo strings pad, Rhodes chords, plucked arpeggios, expressive melody,
 *     rounded bass, soft kick + brushed snare/rimshot + shaker groove, and subtle vinyl warmth.
 * - Multi-stage realistic FIRECRACKER SFX (whistle launch → bass boom → sparkling crackle pops)
 *   plus rich tactile SFX for every interaction.
 */
export function createAudioEngine(musicConfig, cassetteTracks = []) {
  const defaultTracks =
    Array.isArray(cassetteTracks) && cassetteTracks.length > 0
      ? cassetteTracks
      : [
          {
            id: 'midnight-cassette',
            title: 'Midnight Cassette',
            mood: 'Warm electric piano',
            bpm: musicConfig.bpm ?? 82,
            mp3Url: musicConfig.mp3Url || '',
          },
        ];

  let initialized = false;
  let started = false;
  let playing = false;
  let muted = false;
  let volume = 0.85;
  let ducked = false;
  let currentTrackIndex = 0;
  let pausedByVisibility = false;
  let mp3Audio = null;

  // Tone graph
  let masterBus = null;
  let musicBus = null;
  let sfxBus = null;
  let pianoSynth = null;
  let padSynth = null;
  let pluckSynth = null;
  let leadSynth = null;
  let bassSynth = null;
  let kickSynth = null;
  let brushSynth = null;
  let hatSynth = null;
  let crackleNode = null;

  // SFX instruments
  let chimeSynth = null;
  let bellSynth = null;
  let noiseBurst = null;
  let cracklePop = null;
  let whistleSynth = null;
  let popSynth = null;
  let thudSynth = null;
  let activeParts = [];

  const listeners = new Set();

  function getState() {
    return {
      initialized,
      started,
      playing,
      muted,
      volume,
      trackIndex: currentTrackIndex,
      track: defaultTracks[currentTrackIndex],
      tracks: defaultTracks,
    };
  }

  function emit() {
    const state = getState();
    listeners.forEach((fn) => fn(state));
  }

  function sliderToDb(v) {
    if (v <= 0.01) return -60;
    return -26 + v * 26;
  }

  function applyGainAndMute() {
    const duckMultiplier = ducked ? 0.22 : 1;
    if (masterBus) {
      masterBus.mute = muted;
      masterBus.volume.value = sliderToDb(volume);
    }
    if (musicBus) {
      const baseDb = musicConfig.volumeDb ?? -7;
      musicBus.volume.rampTo(ducked ? baseDb - 14 : baseDb, 0.28);
    }
    if (mp3Audio) {
      mp3Audio.muted = muted;
      mp3Audio.volume = Math.max(0, Math.min(1, volume * 0.8 * duckMultiplier));
      if (muted || !playing || pausedByVisibility) {
        mp3Audio.pause();
      } else if (started) {
        mp3Audio.play().catch(() => {});
      }
    }
  }

  function setDucking(active) {
    ducked = Boolean(active);
    applyGainAndMute();
  }

  function clearActiveParts() {
    activeParts.forEach((p) => {
      try {
        p.stop?.();
        p.dispose?.();
      } catch {
        // Ignore cleanup errors
      }
    });
    activeParts = [];
  }

  function stopMp3() {
    if (mp3Audio) {
      mp3Audio.pause();
      mp3Audio.currentTime = 0;
      mp3Audio = null;
    }
  }

  function buildTrackScore(trackIndex) {
    const idx = ((trackIndex % 3) + 3) % 3;
    const transport = Tone.getTransport();
    transport.cancel(0);
    transport.position = 0;

    if (idx === 0) {
      // Track 1: Midnight Cassette — lush romantic cinematic lo-fi (Fmaj7 - Dm7 - Gm7 - C9)
      transport.bpm.value = defaultTracks[trackIndex]?.bpm ?? 82;
      transport.swing = 0.2;
      transport.swingSubdivision = '8n';

      const chords = [
        { time: '0:0:0', notes: ['F3', 'A3', 'C4', 'E4'], dur: '1m' },
        { time: '1:0:0', notes: ['D3', 'F3', 'A3', 'C4'], dur: '1m' },
        { time: '2:0:0', notes: ['G3', 'Bb3', 'D4', 'F4'], dur: '1m' },
        { time: '3:0:0', notes: ['C3', 'E3', 'Bb3', 'D4'], dur: '1m' },
      ];
      const arp = [
        { time: '0:0:0', note: 'A4' }, { time: '0:0:2', note: 'C5' }, { time: '0:1:0', note: 'E5' }, { time: '0:1:2', note: 'C5' },
        { time: '0:2:0', note: 'F5' }, { time: '0:2:2', note: 'E5' }, { time: '0:3:0', note: 'C5' }, { time: '0:3:2', note: 'A4' },
        { time: '1:0:0', note: 'F4' }, { time: '1:0:2', note: 'A4' }, { time: '1:1:0', note: 'C5' }, { time: '1:1:2', note: 'A4' },
        { time: '1:2:0', note: 'D5' }, { time: '1:2:2', note: 'C5' }, { time: '1:3:0', note: 'A4' }, { time: '1:3:2', note: 'F4' },
        { time: '2:0:0', note: 'G4' }, { time: '2:0:2', note: 'Bb4' }, { time: '2:1:0', note: 'D5' }, { time: '2:1:2', note: 'F5' },
        { time: '2:2:0', note: 'E5' }, { time: '2:2:2', note: 'D5' }, { time: '2:3:0', note: 'Bb4' }, { time: '2:3:2', note: 'G4' },
        { time: '3:0:0', note: 'G4' }, { time: '3:0:2', note: 'Bb4' }, { time: '3:1:0', note: 'C5' }, { time: '3:1:2', note: 'E5' },
        { time: '3:2:0', note: 'D5' }, { time: '3:2:2', note: 'C5' }, { time: '3:3:0', note: 'Bb4' }, { time: '3:3:2', note: 'A4' },
      ];
      const melody = [
        { time: '0:0:2', note: 'C5', dur: '4n.' },
        { time: '0:2:0', note: 'E5', dur: '4n' },
        { time: '0:3:0', note: 'D5', dur: '8n' },
        { time: '0:3:2', note: 'C5', dur: '8n' },
        { time: '1:0:0', note: 'A4', dur: '2n' },
        { time: '1:2:2', note: 'G4', dur: '8n' },
        { time: '1:3:0', note: 'A4', dur: '4n' },
        { time: '2:0:0', note: 'Bb4', dur: '4n.' },
        { time: '2:1:2', note: 'D5', dur: '4n' },
        { time: '2:3:0', note: 'C5', dur: '4n' },
        { time: '3:0:0', note: 'G4', dur: '2n' },
        { time: '3:2:2', note: 'C5', dur: '4n' },
      ];
      const bass = [
        { time: '0:0:0', note: 'F2', dur: '4n.' }, { time: '0:2:0', note: 'C3', dur: '4n' }, { time: '0:3:2', note: 'E2', dur: '8n' },
        { time: '1:0:0', note: 'D2', dur: '4n.' }, { time: '1:2:0', note: 'A2', dur: '4n' }, { time: '1:3:2', note: 'C3', dur: '8n' },
        { time: '2:0:0', note: 'G2', dur: '4n.' }, { time: '2:2:0', note: 'D3', dur: '4n' }, { time: '2:3:2', note: 'F2', dur: '8n' },
        { time: '3:0:0', note: 'C2', dur: '4n.' }, { time: '3:2:0', note: 'G2', dur: '4n' }, { time: '3:3:2', note: 'E2', dur: '8n' },
      ];
      return { chords, arp, melody, bass, loopEnd: '4m', kickPattern: ['0:0:0', '0:2:2', '1:0:0', '1:2:2', '2:0:0', '2:2:2', '3:0:0', '3:2:2'] };
    }

    if (idx === 1) {
      // Track 2: Aqua Splash Lounge — shimmering breezy celebratory groove (Cmaj9 - Am7 - Fmaj7 - G13)
      transport.bpm.value = defaultTracks[trackIndex]?.bpm ?? 92;
      transport.swing = 0.14;
      transport.swingSubdivision = '8n';

      const chords = [
        { time: '0:0:0', notes: ['C3', 'E3', 'B3', 'D4'], dur: '1m' },
        { time: '1:0:0', notes: ['A2', 'E3', 'G3', 'C4'], dur: '1m' },
        { time: '2:0:0', notes: ['F3', 'A3', 'C4', 'E4'], dur: '1m' },
        { time: '3:0:0', notes: ['G3', 'B3', 'D4', 'E4'], dur: '1m' },
      ];
      const arp = [
        { time: '0:0:0', note: 'E5' }, { time: '0:0:2', note: 'G5' }, { time: '0:1:0', note: 'B4' }, { time: '0:1:2', note: 'D5' },
        { time: '0:2:0', note: 'E5' }, { time: '0:2:2', note: 'D5' }, { time: '0:3:0', note: 'C5' }, { time: '0:3:2', note: 'B4' },
        { time: '1:0:0', note: 'C5' }, { time: '1:0:2', note: 'E5' }, { time: '1:1:0', note: 'A4' }, { time: '1:1:2', note: 'C5' },
        { time: '1:2:0', note: 'D5' }, { time: '1:2:2', note: 'C5' }, { time: '1:3:0', note: 'B4' }, { time: '1:3:2', note: 'G4' },
        { time: '2:0:0', note: 'A4' }, { time: '2:0:2', note: 'C5' }, { time: '2:1:0', note: 'E5' }, { time: '2:1:2', note: 'G5' },
        { time: '2:2:0', note: 'F5' }, { time: '2:2:2', note: 'E5' }, { time: '2:3:0', note: 'C5' }, { time: '2:3:2', note: 'A4' },
        { time: '3:0:0', note: 'B4' }, { time: '3:0:2', note: 'D5' }, { time: '3:1:0', note: 'G5' }, { time: '3:1:2', note: 'E5' },
        { time: '3:2:0', note: 'D5' }, { time: '3:2:2', note: 'B4' }, { time: '3:3:0', note: 'A4' }, { time: '3:3:2', note: 'G4' },
      ];
      const melody = [
        { time: '0:0:0', note: 'G5', dur: '4n' }, { time: '0:1:2', note: 'E5', dur: '4n' }, { time: '0:3:0', note: 'D5', dur: '4n' },
        { time: '1:0:0', note: 'E5', dur: '4n' }, { time: '1:1:2', note: 'C5', dur: '4n' }, { time: '1:2:2', note: 'A4', dur: '4n' },
        { time: '2:0:0', note: 'C5', dur: '4n' }, { time: '2:1:2', note: 'E5', dur: '4n' }, { time: '2:3:0', note: 'F5', dur: '4n' },
        { time: '3:0:0', note: 'D5', dur: '2n' }, { time: '3:2:2', note: 'B4', dur: '4n' },
      ];
      const bass = [
        { time: '0:0:0', note: 'C2', dur: '4n' }, { time: '0:2:0', note: 'G2', dur: '4n' },
        { time: '1:0:0', note: 'A1', dur: '4n' }, { time: '1:2:0', note: 'E2', dur: '4n' },
        { time: '2:0:0', note: 'F2', dur: '4n' }, { time: '2:2:0', note: 'C3', dur: '4n' },
        { time: '3:0:0', note: 'G2', dur: '4n' }, { time: '3:2:0', note: 'B2', dur: '4n' },
      ];
      return { chords, arp, melody, bass, loopEnd: '4m', kickPattern: ['0:0:0', '0:1:2', '0:2:0', '1:0:0', '1:2:0', '2:0:0', '2:1:2', '2:2:0', '3:0:0', '3:2:0'] };
    }

    // Track 3: Golden Hour Slowdance — dreamy fairy-tale music-box ballad (Gmaj7 - Em7 - Cmaj7 - D7)
    transport.bpm.value = defaultTracks[trackIndex]?.bpm ?? 72;
    transport.swing = 0.08;
    transport.swingSubdivision = '8n';

    const chords = [
      { time: '0:0:0', notes: ['G3', 'B3', 'D4', 'F#4'], dur: '1m' },
      { time: '1:0:0', notes: ['E3', 'G3', 'B3', 'D4'], dur: '1m' },
      { time: '2:0:0', notes: ['C3', 'E3', 'G3', 'B3'], dur: '1m' },
      { time: '3:0:0', notes: ['D3', 'F#3', 'A3', 'C4'], dur: '1m' },
    ];
    const arp = [
      { time: '0:0:0', note: 'B4' }, { time: '0:1:0', note: 'D5' }, { time: '0:2:0', note: 'F#5' }, { time: '0:3:0', note: 'D5' },
      { time: '1:0:0', note: 'G4' }, { time: '1:1:0', note: 'B4' }, { time: '1:2:0', note: 'E5' }, { time: '1:3:0', note: 'B4' },
      { time: '2:0:0', note: 'E4' }, { time: '2:1:0', note: 'G4' }, { time: '2:2:0', note: 'B4' }, { time: '2:3:0', note: 'E5' },
      { time: '3:0:0', note: 'F#4' }, { time: '3:1:0', note: 'A4' }, { time: '3:2:0', note: 'C5' }, { time: '3:3:0', note: 'D5' },
    ];
    const melody = [
      { time: '0:0:0', note: 'D5', dur: '2n' }, { time: '0:2:0', note: 'F#5', dur: '2n' },
      { time: '1:0:0', note: 'E5', dur: '2n' }, { time: '1:2:0', note: 'B4', dur: '2n' },
      { time: '2:0:0', note: 'G5', dur: '4n.' }, { time: '2:2:0', note: 'E5', dur: '4n' }, { time: '2:3:0', note: 'D5', dur: '4n' },
      { time: '3:0:0', note: 'A4', dur: '2n.' },
    ];
    const bass = [
      { time: '0:0:0', note: 'G2', dur: '2n.' },
      { time: '1:0:0', note: 'E2', dur: '2n.' },
      { time: '2:0:0', note: 'C2', dur: '2n.' },
      { time: '3:0:0', note: 'D2', dur: '2n.' },
    ];
    return { chords, arp, melody, bass, loopEnd: '4m', kickPattern: ['0:0:0', '1:0:0', '2:0:0', '3:0:0'] };
  }

  function loadCurrentTrack() {
    clearActiveParts();
    stopMp3();

    const track = defaultTracks[currentTrackIndex];
    const mp3Candidate = track?.mp3Url || (currentTrackIndex === 0 ? musicConfig.mp3Url : '');

    if (mp3Candidate) {
      if (crackleNode && crackleNode.state === 'started') crackleNode.stop();
      Tone.getTransport().pause();
      mp3Audio = new Audio(assetUrl(mp3Candidate));
      mp3Audio.loop = true;
      applyGainAndMute();
      if (playing && !muted && !pausedByVisibility) {
        mp3Audio.play().catch(() => {});
      }
      return;
    }

    const score = buildTrackScore(currentTrackIndex);

    // 1) Warm lush strings pad swell
    const padPart = new Tone.Part((time, val) => {
      padSynth.triggerAttackRelease(val.notes, val.dur, time, 0.22);
    }, score.chords);
    padPart.loop = true;
    padPart.loopEnd = score.loopEnd;
    padPart.start(0);

    // 2) Warm electric piano rhythmic chords
    const pianoPart = new Tone.Part((time, val) => {
      pianoSynth.triggerAttackRelease(val.notes, '2n.', time, 0.36);
    }, score.chords);
    pianoPart.loop = true;
    pianoPart.loopEnd = score.loopEnd;
    pianoPart.start(0);

    // 3) Shimmering plucked arpeggio (keeps the music alive & emotional!)
    const arpPart = new Tone.Part((time, val) => {
      pluckSynth.triggerAttackRelease(val.note, '8n', time, 0.28);
    }, score.arp);
    arpPart.loop = true;
    arpPart.loopEnd = score.loopEnd;
    arpPart.start(0);

    // 4) Expressive singing melody lead
    const melodyPart = new Tone.Part((time, val) => {
      leadSynth.triggerAttackRelease(val.note, val.dur, time, 0.34);
    }, score.melody);
    melodyPart.loop = true;
    melodyPart.loopEnd = score.loopEnd;
    melodyPart.start(0);

    // 5) Rounded warm bass
    const bassPart = new Tone.Part((time, val) => {
      bassSynth.triggerAttackRelease(val.note, val.dur, time, 0.58);
    }, score.bass);
    bassPart.loop = true;
    bassPart.loopEnd = score.loopEnd;
    bassPart.start(0);

    // 6) Gentle heartbeat kick
    const kickPart = new Tone.Part((time) => {
      kickSynth.triggerAttackRelease('C1', '8n', time, 0.55);
    }, score.kickPattern.map((t) => ({ time: t })));
    kickPart.loop = true;
    kickPart.loopEnd = score.loopEnd;
    kickPart.start(0);

    // 7) Brushed snare & crisp shaker hi-hat
    const brushLoop = new Tone.Loop((time) => {
      brushSynth.triggerAttackRelease('8n', time);
    }, '2n');
    brushLoop.start('0:1:0');

    const hatLoop = new Tone.Loop((time) => {
      hatSynth.triggerAttackRelease('16n', time);
    }, '8n');
    hatLoop.start(0);

    activeParts = [padPart, pianoPart, arpPart, melodyPart, bassPart, kickPart, brushLoop, hatLoop];

    if (playing && !pausedByVisibility) {
      if (crackleNode && crackleNode.state !== 'started') crackleNode.start();
      Tone.getTransport().start();
    }
    applyGainAndMute();
  }

  async function initGraph() {
    if (initialized) return;
    initialized = true;

    masterBus = new Tone.Volume(sliderToDb(volume)).toDestination();
    musicBus = new Tone.Volume(musicConfig.volumeDb ?? -7).connect(masterBus);
    sfxBus = new Tone.Volume(musicConfig.sfxVolumeDb ?? -3).connect(masterBus);

    const reverb = new Tone.Reverb({ decay: 1.8, wet: 0.32 }).connect(musicBus);
    const sfxReverb = new Tone.Reverb({ decay: 1.5, wet: 0.28 }).connect(sfxBus);
    const chorus = new Tone.Chorus({ frequency: 1.3, delayTime: 3.8, depth: 0.5, wet: 0.4 }).start();
    const lpFilter = new Tone.Filter({ frequency: 2600, type: 'lowpass', rolloff: -12 }).connect(reverb);
    chorus.connect(lpFilter);

    // Rich stereo string pad
    padSynth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'fatsawtooth', count: 3, spread: 18 },
      envelope: { attack: 0.65, decay: 0.6, sustain: 0.72, release: 2.4 },
    }).connect(new Tone.Filter({ frequency: 980, type: 'lowpass' }).connect(reverb));
    padSynth.volume.value = -13;

    // Warm electric piano
    pianoSynth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.025, decay: 0.85, sustain: 0.32, release: 2.0 },
    }).connect(chorus);
    pianoSynth.volume.value = -4;

    // Shimmering harp/kalimba-style pluck arpeggio
    pluckSynth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'sine' },
      envelope: { attack: 0.008, decay: 0.36, sustain: 0.08, release: 0.9 },
    }).connect(reverb);
    pluckSynth.volume.value = -9;

    // Expressive singing bell-piano lead melody
    leadSynth = new Tone.Synth({
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.04, decay: 0.4, sustain: 0.45, release: 1.4 },
    }).connect(chorus);
    leadSynth.volume.value = -5;

    // Rounded warm bass
    bassSynth = new Tone.MonoSynth({
      oscillator: { type: 'sine' },
      filter: { Q: 1.5, type: 'lowpass', rolloff: -12 },
      envelope: { attack: 0.03, decay: 0.35, sustain: 0.52, release: 0.8 },
    }).connect(lpFilter);
    bassSynth.volume.value = -5;

    // Soft heartbeat kick
    kickSynth = new Tone.MembraneSynth({
      pitchDecay: 0.045,
      octaves: 3,
      oscillator: { type: 'sine' },
      envelope: { attack: 0.004, decay: 0.24, sustain: 0, release: 0.1 },
    }).connect(musicBus);
    kickSynth.volume.value = -13;

    const brushFilter = new Tone.Filter({ frequency: 1550, type: 'bandpass', Q: 0.9 }).connect(reverb);
    brushSynth = new Tone.NoiseSynth({
      noise: { type: 'pink' },
      envelope: { attack: 0.01, decay: 0.13, sustain: 0, release: 0.07 },
    }).connect(brushFilter);
    brushSynth.volume.value = -17;

    const hatFilter = new Tone.Filter({ frequency: 5200, type: 'highpass' }).connect(musicBus);
    hatSynth = new Tone.NoiseSynth({
      noise: { type: 'white' },
      envelope: { attack: 0.004, decay: 0.035, sustain: 0, release: 0.02 },
    }).connect(hatFilter);
    hatSynth.volume.value = -27;

    if (musicConfig.vinylCrackle !== false) {
      const crackleFilter = new Tone.Filter({ frequency: 2400, type: 'bandpass', Q: 0.8 }).connect(musicBus);
      crackleNode = new Tone.Noise('brown');
      const crackleGain = new Tone.Volume(-36).connect(crackleFilter);
      crackleNode.connect(crackleGain);
    }

    // ---- Upgraded SFX Instruments ----
    chimeSynth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'sine' },
      envelope: { attack: 0.008, decay: 0.5, sustain: 0.12, release: 1.4 },
    }).connect(sfxReverb);
    chimeSynth.volume.value = -2;

    bellSynth = new Tone.MetalSynth({
      frequency: 1240,
      envelope: { attack: 0.002, decay: 0.55, release: 0.4 },
      harmonicity: 5.1,
      modulationIndex: 18,
      resonance: 3600,
      octaves: 1.2,
    }).connect(sfxReverb);
    bellSynth.volume.value = -16;

    const boomFilter = new Tone.Filter({ frequency: 680, type: 'lowpass' }).connect(sfxReverb);
    noiseBurst = new Tone.NoiseSynth({
      noise: { type: 'pink' },
      envelope: { attack: 0.01, decay: 0.52, sustain: 0, release: 0.25 },
    }).connect(boomFilter);
    noiseBurst.volume.value = -4;

    const crackleSfxFilter = new Tone.Filter({ frequency: 3400, type: 'highpass' }).connect(sfxReverb);
    cracklePop = new Tone.NoiseSynth({
      noise: { type: 'white' },
      envelope: { attack: 0.001, decay: 0.04, sustain: 0, release: 0.02 },
    }).connect(crackleSfxFilter);
    cracklePop.volume.value = -8;

    whistleSynth = new Tone.Synth({
      oscillator: { type: 'sine' },
      envelope: { attack: 0.04, decay: 0.28, sustain: 0, release: 0.12 },
    }).connect(sfxReverb);
    whistleSynth.volume.value = -14;

    popSynth = new Tone.MembraneSynth({
      pitchDecay: 0.035,
      octaves: 4,
      oscillator: { type: 'sine' },
      envelope: { attack: 0.002, decay: 0.12, sustain: 0, release: 0.06 },
    }).connect(sfxBus);
    popSynth.volume.value = -6;

    thudSynth = new Tone.MembraneSynth({
      pitchDecay: 0.09,
      octaves: 3.5,
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.003, decay: 0.36, sustain: 0, release: 0.18 },
    }).connect(sfxBus);
    thudSynth.volume.value = -3;
  }

  async function start() {
    if (!musicConfig.enabled) return;
    try {
      await Tone.start();
      await initGraph();
      started = true;
      playing = true;
      pausedByVisibility = false;
      loadCurrentTrack();
      emit();
    } catch {
      // Autoplay blocked
    }
  }

  async function play() {
    if (!started) {
      await start();
      return;
    }
    playing = true;
    sfx.cassetteClick();
    if (mp3Audio) {
      if (!muted && !pausedByVisibility) await mp3Audio.play().catch(() => {});
    } else {
      if (crackleNode && crackleNode.state !== 'started') crackleNode.start();
      Tone.getTransport().start();
    }
    emit();
  }

  function pause() {
    playing = false;
    sfx.cassetteClick();
    if (mp3Audio) {
      mp3Audio.pause();
    } else {
      Tone.getTransport().pause();
      if (crackleNode && crackleNode.state === 'started') crackleNode.stop();
    }
    emit();
  }

  async function togglePlay() {
    if (playing) {
      pause();
    } else {
      await play();
    }
  }

  async function selectTrack(index) {
    currentTrackIndex = ((index % defaultTracks.length) + defaultTracks.length) % defaultTracks.length;
    if (!started) {
      await start();
      return;
    }
    sfx.cassetteClick();
    playing = true;
    loadCurrentTrack();
    emit();
  }

  async function nextTrack() {
    await selectTrack(currentTrackIndex + 1);
  }

  function setVolume(nextVol) {
    volume = Math.max(0, Math.min(1, Number(nextVol)));
    if (volume > 0 && muted) muted = false;
    applyGainAndMute();
    emit();
  }

  function toggleMute() {
    muted = !muted;
    applyGainAndMute();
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
      if (playing && !muted) {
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

  function triggerSingleFirecracker(offsetSec = 0) {
    if (!readyForSfx()) return;
    const base = Tone.now() + offsetSec;
    // 1) Rising firework whistle (safe scheduling for rapid taps)
    try {
      whistleSynth?.frequency.setValueAtTime(520, base);
      whistleSynth?.frequency.exponentialRampToValueAtTime(1950 + Math.random() * 550, base + 0.24);
      whistleSynth?.triggerAttackRelease(520, '8n', base, 0.35);
    } catch {
      // Ignore overlapping rapid-tap ramp errors
    }
    // 2) Deep punchy boom
    thudSynth?.triggerAttackRelease('E1', '4n', base + 0.25, 0.9);
    noiseBurst?.triggerAttackRelease('4n', base + 0.24, 0.88);
    // 3) Realistic Diwali / NYE sparkling crackle barrage!
    for (let i = 0; i < 10; i++) {
      const popAt = base + 0.3 + Math.random() * 0.65;
      cracklePop?.triggerAttackRelease('32n', popAt, 0.4 + Math.random() * 0.55);
    }
    const sparkles = ['A5', 'C6', 'E6', 'G6', 'B6'];
    chimeSynth?.triggerAttackRelease(
      sparkles[Math.floor(Math.random() * sparkles.length)],
      '16n',
      base + 0.32,
      0.24
    );
  }

  const sfx = {
    cassetteClick() {
      if (!readyForSfx()) return;
      const now = Tone.now();
      cracklePop?.triggerAttackRelease('32n', now, 0.65);
      popSynth?.triggerAttackRelease('G2', '32n', now + 0.015, 0.45);
    },
    waxSealBreak() {
      if (!readyForSfx()) return;
      const now = Tone.now();
      cracklePop?.triggerAttackRelease('32n', now, 0.9);
      thudSynth?.triggerAttackRelease('G1', '8n', now + 0.02, 0.72);
      noiseBurst?.triggerAttackRelease('16n', now + 0.04, 0.52);
    },
    envelopeOpen() {
      if (!readyForSfx()) return;
      const now = Tone.now();
      ['F4', 'A4', 'C5', 'E5', 'F5', 'A5', 'C6'].forEach((n, i) => {
        chimeSynth?.triggerAttackRelease(n, '2n', now + 0.08 + i * 0.075, 0.36);
      });
      bellSynth?.triggerAttackRelease('C6', '8n', now + 0.56, 0.25);
    },
    countdownTick(isFinalFive = false) {
      if (!readyForSfx()) return;
      if (isFinalFive) {
        const now = Tone.now();
        thudSynth?.triggerAttackRelease('C2', '16n', now, 0.45);
        popSynth?.triggerAttackRelease('G5', '32n', now, 0.45);
      }
    },
    midnightFanfare() {
      if (!readyForSfx()) return;
      // Grand triple-firecracker celebration + sparkling chord cascade!
      triggerSingleFirecracker(0);
      triggerSingleFirecracker(0.45);
      triggerSingleFirecracker(0.95);
      const now = Tone.now();
      ['C4', 'E4', 'G4', 'B4', 'C5', 'E5', 'G5', 'C6'].forEach((n, i) => {
        chimeSynth?.triggerAttackRelease(n, '2n', now + 0.1 + i * 0.065, 0.42);
      });
      bellSynth?.triggerAttackRelease('G6', '4n', now + 0.42, 0.28);
    },
    firework() {
      triggerSingleFirecracker(0);
    },
    bubblePop() {
      if (!readyForSfx()) return;
      const now = Tone.now();
      const pitch = ['G4', 'A4', 'C5', 'D5', 'E5'][Math.floor(Math.random() * 5)];
      popSynth?.triggerAttackRelease(pitch, '32n', now, 0.6);
      chimeSynth?.triggerAttackRelease('A6', '32n', now + 0.025, 0.22);
    },
    wishDrop() {
      if (!readyForSfx()) return;
      const now = Tone.now();
      cracklePop?.triggerAttackRelease('32n', now, 0.35);
      ['A4', 'C5', 'E5', 'A5'].forEach((n, i) => {
        chimeSynth?.triggerAttackRelease(n, '8n', now + 0.12 + i * 0.06, 0.32);
      });
      bellSynth?.triggerAttackRelease('E6', '16n', now + 0.42, 0.3);
    },
    softClick() {
      if (!readyForSfx()) return;
      popSynth?.triggerAttackRelease('E4', '32n', Tone.now(), 0.28);
    },
    pdfReady() {
      if (!readyForSfx()) return;
      const now = Tone.now();
      ['F4', 'A4', 'C5', 'F5', 'A5', 'C6'].forEach((n, i) => {
        chimeSynth?.triggerAttackRelease(n, '4n', now + i * 0.075, 0.36);
      });
      bellSynth?.triggerAttackRelease('F6', '8n', now + 0.45, 0.22);
    },
    replay() {
      if (!readyForSfx()) return;
      const now = Tone.now();
      ['G5', 'E5', 'C5', 'A4', 'F4'].forEach((n, i) => {
        chimeSynth?.triggerAttackRelease(n, '8n', now + i * 0.065, 0.3);
      });
    },
    trophyGleam() {
      if (!readyForSfx()) return;
      const now = Tone.now();
      bellSynth?.triggerAttackRelease('D6', '8n', now, 0.26);
      ['D5', 'F#5', 'A5', 'D6'].forEach((n, i) => {
        chimeSynth?.triggerAttackRelease(n, '4n', now + 0.05 + i * 0.055, 0.3);
      });
    },
    crownDrop() {
      if (!readyForSfx()) return;
      triggerSingleFirecracker(0);
      const now = Tone.now();
      ['G4', 'B4', 'D5', 'G5', 'B5'].forEach((n, i) => {
        chimeSynth?.triggerAttackRelease(n, '2n', now + 0.06 + i * 0.065, 0.34);
      });
      bellSynth?.triggerAttackRelease('G6', '4n', now + 0.34, 0.26);
    },
    brushDot() {
      if (!readyForSfx()) return;
      const pitches = ['C5', 'D5', 'E5', 'G5', 'A5'];
      chimeSynth?.triggerAttackRelease(pitches[Math.floor(Math.random() * pitches.length)], '32n', Tone.now(), 0.16);
    },
    secretUnlock() {
      if (!readyForSfx()) return;
      triggerSingleFirecracker(0);
      const now = Tone.now();
      ['F4', 'A4', 'C5', 'E5', 'F5', 'A5', 'C6'].forEach((n, i) => {
        chimeSynth?.triggerAttackRelease(n, '4n', now + i * 0.07, 0.34);
      });
      bellSynth?.triggerAttackRelease('C6', '8n', now + 0.5, 0.28);
    },
    shuffleDeck() {
      if (!readyForSfx()) return;
      const now = Tone.now();
      [0, 0.055, 0.11, 0.165, 0.22].forEach((offset) => {
        cracklePop?.triggerAttackRelease('32n', now + offset, 0.48);
      });
    },
    cardFlip() {
      if (!readyForSfx()) return;
      const now = Tone.now();
      cracklePop?.triggerAttackRelease('32n', now, 0.4);
      chimeSynth?.triggerAttackRelease('E5', '16n', now + 0.04, 0.26);
      chimeSynth?.triggerAttackRelease('B5', '8n', now + 0.09, 0.22);
    },
  };

  function destroy() {
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    clearActiveParts();
    stopMp3();
    try {
      if (crackleNode && crackleNode.state === 'started') crackleNode.stop();
      Tone.getTransport().stop();
    } catch {
      // Ignore cleanup errors
    }
  }

  return {
    start,
    play,
    pause,
    togglePlay,
    selectTrack,
    nextTrack,
    setVolume,
    setDucking,
    toggleMute,
    isMuted: () => muted,
    isStarted: () => started,
    getState,
    onChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    sfx,
    destroy,
  };
}
