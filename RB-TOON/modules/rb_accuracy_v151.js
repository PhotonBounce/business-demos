// RB v15.1 PHOTONBOUNCE REAL-AUDIO PLAYING-ACCURACY ENGINE
// Drives RISHAD-03 (drums), LEAD-01 (6-string guitar), BASS-02 (4-string bass),
// VOX-04/DUET-05/DIVAs (hysteresis-gated vocal lip-sync), and DJ-06 (synth/FX transients)
// directly from live WebAudio FFT spectral flux, parabolic-interpolated pitch tracking
// (38-400 Hz bass, 80-1400 Hz lead), and 12-semitone chromagram harmony matching!

const BASS_OPEN_MIDI = [28, 33, 38, 43];       // E1, A1, D2, G2
const GUITAR_OPEN_MIDI = [40, 45, 50, 55, 59, 64]; // E2, A2, D3, G3, B3, E4

// Pitch-class templates for CHORD_LIBRARY_V15: Am, F, C, G, Em, Dm, E7
const CHORD_TEMPLATES = [
  [9, 0, 4],     // Am (A, C, E)
  [5, 9, 0],     // F  (F, A, C)
  [0, 4, 7],     // C  (C, E, G)
  [7, 11, 2],    // G  (G, B, D)
  [4, 7, 11],    // Em (E, G, B)
  [2, 5, 9],     // Dm (D, F, A)
  [4, 8, 11, 2], // E7 (E, G#, B, D)
];

function freqToMidi(hz) {
  return 69 + 12 * Math.log2(Math.max(20, hz) / 440.0);
}

function parabolicPeakFreq(freqData, loBin, hiBin, binHz) {
  let maxVal = 0;
  let maxBin = -1;
  let sumVal = 0;
  let count = 0;
  for (let i = loBin; i <= hiBin; i++) {
    const v = freqData[i] || 0;
    sumVal += v;
    count++;
    if (v > maxVal) {
      maxVal = v;
      maxBin = i;
    }
  }
  const avg = count > 0 ? sumVal / count : 1;
  const confidence = maxVal > 18 ? Math.min(1, (maxVal / Math.max(1, avg) - 1.2) / 3.5) : 0;
  if (maxBin <= loBin || maxBin >= hiBin || maxVal < 18) {
    return { hz: 0, confidence: 0, peak: maxVal / 255 };
  }
  const y0 = freqData[maxBin - 1] || 0;
  const y1 = freqData[maxBin] || 0;
  const y2 = freqData[maxBin + 1] || 0;
  const denom = (y0 - 2 * y1 + y2);
  const delta = Math.abs(denom) > 1e-4 ? Math.max(-0.5, Math.min(0.5, 0.5 * (y0 - y2) / denom)) : 0;
  return { hz: (maxBin + delta) * binHz, confidence: Math.max(0, confidence), peak: maxVal / 255 };
}

function midiToStringFret(midi, openNotes, maxFret = 15) {
  const m = Math.round(midi);
  let best = { s: 0, fret: 0, dist: 999 };
  for (let s = 0; s < openNotes.length; s++) {
    const f = m - openNotes[s];
    if (f >= 0 && f <= maxFret) {
      // Prefer comfortable mid-neck positions (frets 1..9)
      const score = Math.abs(f - 4.5);
      if (score < best.dist) {
        best = { s, fret: f, dist: score };
      }
    }
  }
  return { s: best.s, fret: best.fret };
}

export function createAccuracyEngineV151() {
  let prevSpec = null;
  let kickEnv = 0, snareEnv = 0, hatEnv = 0, crashEnv = 0;
  let kickCool = 0, snareCool = 0, hatCool = 0;
  let leadPluckEnv = 0, bassPluckEnv = 0;
  let lastLeadFret = { s: 2, fret: 2 };
  let lastBassFret = { s: 0, fret: 0 };
  let currentChordIdx = 0;
  let chordHoldMs = 0;
  let vocalGateOpen = false;
  let vocalHoldMs = 0;
  let lastMs = performance.now();
  let lastLeadEnergy = 0, lastBassEnergy = 0;

  return {
    update(freqMain, sampleRate, fftSize, isAudioLive, rawVocalScore, t) {
      const nowMs = performance.now();
      const dt = Math.min(0.05, Math.max(0.004, (nowMs - lastMs) / 1000));
      lastMs = nowMs;

      // Decay envelopes smoothly (realistic physical rebound & sustain)
      kickEnv  *= Math.exp(-dt * 11.0);
      snareEnv *= Math.exp(-dt * 14.0);
      hatEnv   *= Math.exp(-dt * 18.0);
      crashEnv *= Math.exp(-dt * 4.5);
      leadPluckEnv *= Math.exp(-dt * 12.0);
      bassPluckEnv *= Math.exp(-dt * 9.0);
      kickCool  = Math.max(0, kickCool - dt);
      snareCool = Math.max(0, snareCool - dt);
      hatCool   = Math.max(0, hatCool - dt);

      if (!isAudioLive || !freqMain || freqMain.length < 64) {
        // Gentle musical demo groove when paused/idle (no frantic thrashing!)
        const idlePulse = Math.max(0, Math.sin(t * 2.2)) * 0.25;
        return {
          isAudioLive: false,
          kickHit: idlePulse,
          snareHit: 0,
          hatHit: 0,
          crashHit: 0,
          leftStickLift: 0.10 + Math.sin(t * 1.8) * 0.03,
          rightStickLift: 0.12 + Math.cos(t * 1.8) * 0.03,
          leftPieceKey: 'snare',
          rightPieceKey: 'hihat',
          chordIdx: Math.abs(Math.floor(t * 0.35)) % CHORD_TEMPLATES.length,
          leadNote: lastLeadFret,
          bassNote: lastBassFret,
          leadPluckEnv: 0.15,
          bassPluckEnv: 0.15,
          vocalGateOpen: false,
          vocalScale: 0.0,
          djScratch: 0.0,
        };
      }

      const sr = sampleRate || 44100;
      const nFft = fftSize || (freqMain.length * 2);
      const binHz = sr / nFft;
      const maxBin = freqMain.length - 1;
      const hzToBin = (hz) => Math.max(1, Math.min(maxBin, Math.round(hz / binHz)));

      if (!prevSpec || prevSpec.length !== freqMain.length) {
        prevSpec = new Float32Array(freqMain.length);
      }

      // 1) Positive half-wave spectral flux per drum band
      const bandFlux = (loHz, hiHz) => {
        const a = hzToBin(loHz), b = hzToBin(hiHz);
        let flux = 0, energy = 0, cnt = 0;
        for (let i = a; i <= b; i++) {
          const cur = freqMain[i] / 255.0;
          const diff = cur - prevSpec[i];
          if (diff > 0) flux += diff;
          energy += cur;
          cnt++;
        }
        return { flux: cnt ? flux / cnt : 0, energy: cnt ? energy / cnt : 0 };
      };

      const kickB  = bandFlux(38, 115);
      const snareLo = bandFlux(180, 900);
      const snareHi = bandFlux(2000, 4500);
      const hatB   = bandFlux(5200, 14000);
      const bassB  = bandFlux(38, 400);
      const leadB  = bandFlux(80, 1400);

      for (let i = 0; i < freqMain.length; i++) {
        prevSpec[i] = freqMain[i] / 255.0;
      }

      // Trigger drum onsets with refractory cooldowns (no double-triggers!)
      if (kickB.flux > 0.055 && kickB.energy > 0.22 && kickCool <= 0) {
        kickEnv = Math.min(1.0, 0.55 + kickB.flux * 4.5);
        kickCool = 0.14;
      }
      const snareScore = snareLo.flux * 0.6 + snareHi.flux * 0.7;
      if (snareScore > 0.045 && snareLo.energy > 0.14 && snareCool <= 0) {
        snareEnv = Math.min(1.0, 0.55 + snareScore * 5.0);
        snareCool = 0.12;
      }
      if (hatB.flux > 0.030 && hatB.energy > 0.08 && hatCool <= 0) {
        hatEnv = Math.min(1.0, 0.45 + hatB.flux * 6.0);
        if (hatB.energy > 0.36 && kickEnv > 0.4) crashEnv = 1.0;
        hatCool = 0.085;
      }

      // 2) Bass (38-400 Hz) & Lead (80-1400 Hz) parabolic peak pitch tracking + confidence hysteresis
      const bassPeak = parabolicPeakFreq(freqMain, hzToBin(38), hzToBin(400), binHz);
      if (bassPeak.confidence > 0.32 && bassPeak.hz >= 38) {
        lastBassFret = midiToStringFret(freqToMidi(bassPeak.hz), BASS_OPEN_MIDI, 12);
      }
      const bassDelta = bassB.energy - lastBassEnergy;
      lastBassEnergy = bassB.energy;
      if (bassDelta > 0.035 || kickEnv > 0.65) {
        bassPluckEnv = Math.min(1.0, 0.5 + bassB.energy * 0.8);
      }

      const leadPeak = parabolicPeakFreq(freqMain, hzToBin(80), hzToBin(1400), binHz);
      if (leadPeak.confidence > 0.28 && leadPeak.hz >= 80) {
        lastLeadFret = midiToStringFret(freqToMidi(leadPeak.hz), GUITAR_OPEN_MIDI, 15);
      }
      const leadDelta = leadB.energy - lastLeadEnergy;
      lastLeadEnergy = leadB.energy;
      if (leadDelta > 0.032) {
        leadPluckEnv = Math.min(1.0, 0.5 + leadB.energy * 0.9);
      }

      // 3) 12-semitone chromagram chord match (with 280ms hysteresis so fretting hand moves musically!)
      chordHoldMs += dt * 1000;
      if (chordHoldMs > 280 && leadB.energy > 0.12) {
        const chroma = new Float32Array(12);
        const lo = hzToBin(80), hi = hzToBin(1400);
        for (let i = lo; i <= hi; i++) {
          const mag = freqMain[i] / 255.0;
          if (mag < 0.08) continue;
          const pc = ((Math.round(freqToMidi(i * binHz)) % 12) + 12) % 12;
          chroma[pc] += mag * mag;
        }
        let bestIdx = currentChordIdx, bestScore = -1;
        for (let ci = 0; ci < CHORD_TEMPLATES.length; ci++) {
          let sc = 0;
          for (const pc of CHORD_TEMPLATES[ci]) sc += chroma[pc];
          sc /= CHORD_TEMPLATES[ci].length;
          if (ci === currentChordIdx) sc *= 1.15; // stability hysteresis
          if (sc > bestScore) { bestScore = sc; bestIdx = ci; }
        }
        if (bestScore > 0.04) {
          currentChordIdx = bestIdx;
          chordHoldMs = 0;
        }
      }

      // 4) Schmitt-trigger hysteresis gate for vocal lip-sync (avoids chattering on instruments!)
      if (!vocalGateOpen && rawVocalScore > 0.16) {
        vocalGateOpen = true;
        vocalHoldMs = 130;
      } else if (vocalGateOpen) {
        if (rawVocalScore > 0.09) vocalHoldMs = 130;
        else vocalHoldMs -= dt * 1000;
        if (vocalHoldMs <= 0) vocalGateOpen = false;
      }

      // Realistic stick strike kinematics: high anticipation -> snap down to 0.0 on hit -> smooth lift
      const leftStickLift  = snareEnv > 0.35 ? (1.0 - snareEnv) * 0.08 : (0.14 + Math.sin(t * 3.0) * 0.03);
      const rightStickLift = (hatEnv > 0.30 || crashEnv > 0.45) ? (1.0 - Math.max(hatEnv, crashEnv)) * 0.08 : (0.15 + Math.cos(t * 3.2) * 0.03);
      const rightPieceKey  = crashEnv > 0.45 ? 'crash' : (hatB.energy > 0.25 ? 'ride' : 'hihat');
      const leftPieceKey   = (snareLo.energy > snareHi.energy * 1.8 && snareEnv > 0.5) ? 'tom1' : 'snare';

      return {
        isAudioLive: true,
        kickHit: kickEnv,
        snareHit: snareEnv,
        hatHit: hatEnv,
        crashHit: crashEnv,
        leftStickLift,
        rightStickLift,
        leftPieceKey,
        rightPieceKey,
        chordIdx: currentChordIdx,
        leadNote: lastLeadFret,
        bassNote: lastBassFret,
        leadPluckEnv,
        bassPluckEnv,
        vocalGateOpen,
        vocalScale: vocalGateOpen ? Math.min(1.0, rawVocalScore * 1.15) : 0.0,
        djScratch: Math.min(1.0, hatB.flux * 8.0 + snareHi.flux * 5.0),
      };
    }
  };
}
