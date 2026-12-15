// RB v13.0 PHOTONBOUNCE ANATOMICAL MASTER — 18 Camera Modes + Strict 6-Viseme Vocals-Only Formant Classifier
// Classifies REST, AH, EE, OO, FF, SS strictly from isolated vocal formants (F1/F2/F3), NEVER from drums/bass/guitars!
import * as THREE from '../vendor/three.module.min.js';
export { CONCERT_CAMS_V12 as CONCERT_CAMS_V13, createConcertDirectorV12 as createConcertDirectorV13 } from './rb_audio_cam_v12.js';

export function computeVocalVisemeV13(freqMid, freqSide, sampleRate, fftSize, boost = 1.15) {
  if (!freqMid || !freqMid.length) {
    return { vocalScore: 0, leadVoice: 0, duetVoice: 0, bgVoice: 0, viseme: 'REST', isVocalActive: false };
  }
  const binHz   = (sampleRate || 48000) / (fftSize || 1024);
  const subEnd  = Math.max(2, Math.floor(210 / binHz));
  const f1Start = Math.max(subEnd + 1, Math.floor(280 / binHz));
  const f1End   = Math.min(freqMid.length - 1, Math.floor(850 / binHz));
  const f2Start = Math.max(f1End + 1, Math.floor(850 / binHz));
  const f2End   = Math.min(freqMid.length - 1, Math.floor(2500 / binHz));
  const f3Start = Math.max(f2End + 1, Math.floor(2500 / binHz));
  const f3End   = Math.min(freqMid.length - 1, Math.floor(4500 / binHz));
  const hiStart = Math.max(f3End + 1, Math.floor(5200 / binHz));
  const hiEnd   = Math.min(freqMid.length - 1, Math.floor(9500 / binHz));

  let subSum = 0, hiSum = 0;
  for (let i = 1; i <= subEnd; i++) subSum += freqMid[i];
  for (let i = hiStart; i <= hiEnd; i++) hiSum += freqMid[i];
  const subAvg = subSum / Math.max(1, subEnd);
  const hiAvg  = hiSum / Math.max(1, hiEnd - hiStart + 1);

  let mF1 = 0, sF1 = 0, pF1 = 0;
  for (let i = f1Start; i <= f1End; i++) { mF1 += freqMid[i]; sF1 += (freqSide ? freqSide[i] : 0); if (freqMid[i] > pF1) pF1 = freqMid[i]; }
  let mF2 = 0, sF2 = 0, pF2 = 0;
  for (let i = f2Start; i <= f2End; i++) { mF2 += freqMid[i]; sF2 += (freqSide ? freqSide[i] : 0); if (freqMid[i] > pF2) pF2 = freqMid[i]; }
  let mF3 = 0, sF3 = 0;
  for (let i = f3Start; i <= f3End; i++) { mF3 += freqMid[i]; sF3 += (freqSide ? freqSide[i] : 0); }

  const avgMF1 = mF1 / Math.max(1, f1End - f1Start + 1);
  const avgSF1 = sF1 / Math.max(1, f1End - f1Start + 1);
  const avgMF2 = mF2 / Math.max(1, f2End - f2Start + 1);
  const avgSF2 = sF2 / Math.max(1, f2End - f2Start + 1);
  const avgMF3 = mF3 / Math.max(1, f3End - f3Start + 1);
  const avgSF3 = sF3 / Math.max(1, f3End - f3Start + 1);

  const midCore  = (avgMF1 + avgMF2) * 0.5;
  const sideCore = (avgSF1 + avgSF2) * 0.5;
  const centerDominance = midCore > (sideCore * 1.16 + 8) ? 1.0 : 0.0;
  const peakiness = ((pF1 / Math.max(1, avgMF1)) + (pF2 / Math.max(1, avgMF2))) * 0.5;
  const tonalGate = peakiness > 1.32 ? 1.0 : 0.0;

  const netF1 = Math.max(0, avgMF1 - avgSF1 * 0.85 - subAvg * 0.45 - hiAvg * 0.30 - 22);
  const netF2 = Math.max(0, avgMF2 - avgSF2 * 0.85 - hiAvg * 0.50 - 18);
  const netF3 = Math.max(0, avgMF3 - avgSF3 * 0.80 - hiAvg * 0.65 - 16);

  const gate = centerDominance * tonalGate;
  const leadRaw = gate * Math.min(1, (netF1 / 112) * boost);
  const duetRaw = gate * Math.min(1, (netF2 / 108) * boost);
  const leadVoice  = leadRaw > 0.14 ? leadRaw : 0.0;
  const duetVoice  = duetRaw > 0.14 ? duetRaw : 0.0;
  const vocalScore = Math.max(leadVoice, duetVoice);
  const bgVoice    = vocalScore > 0.24 ? Math.min(1, leadVoice * 0.5 + duetVoice * 0.7) : 0.0;

  // 6-Viseme Formant Classifier
  let viseme = 'REST';
  if (vocalScore > 0.14) {
    const fTot = Math.max(1, netF1 + netF2 + netF3);
    const r1 = netF1 / fTot, r2 = netF2 / fTot, r3 = netF3 / fTot;
    if (r3 > 0.34 && r1 < 0.32) viseme = r2 > 0.34 ? 'SS' : 'FF';
    else if (r2 > 0.46 && r1 < 0.42) viseme = 'EE';
    else if (r1 > 0.52 && r2 < 0.30) viseme = 'OO';
    else viseme = 'AH';
  }
  return { vocalScore, leadVoice, duetVoice, bgVoice, viseme, isVocalActive: vocalScore > 0.14 };
}
