// =====================================================================
// koomRo - Seven-Method AI Music Risk Detector
// Unified 7-Signal Master View Component
// Author: Sayema Fatema Jahan
// Institution: Presidency University | Student ID: 232044038
//
// In this component, I provide:
//  1. A direct left-click "Upload Audio" button (processed ephemerally, never stored in browser)
//  2. Live Audio Waveform graph immediately upon upload
//  3. 6 individual signal segments (Methods 1 to 6) displaying real calculated risk percentages
//  4. A large Method 7 Frame below the 6 segments stating:
//     "Combined Music Risk Detection is ..." with huge percentages for both
//     YouTube Copyright Risk Match and Music Distribution Platforms (DSP) Risk Match.
// =====================================================================

import React, { useRef, useState } from 'react';
import {
  UnifiedMultiMethodResult,
  MethodId,
  LiveBackendAnalysisResult,
} from '../types/sevenMethods';
import { METHOD_DESCRIPTORS } from '../data/methodDescriptors';
import {
  Cpu,
  Upload,
  ShieldCheck,
  ArrowRight,
  Activity,
  Youtube,
  Disc3,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { WaveformMatchViewer } from './WaveformMatchViewer';

interface UnifiedSevenMethodViewProps {
  trackTitle: string;
  artist: string;
  bpm: number;
  key: string;
  durationSeconds: number;
  hasCakewalkKotoLoop: boolean;
  hasUploadedAudio: boolean;
  isAnalyzing: boolean;
  audioBuffer: AudioBuffer | null;
  waveformPeaks: number[];
  liveAnalysis: LiveBackendAnalysisResult | null;
  unifiedResult: UnifiedMultiMethodResult;
  onUploadFile: (file: File) => void;
  onSelectTrackPreset: (presetId: string) => void;
  onNavigateToMethod: (methodId: MethodId) => void;
}

export const UnifiedSevenMethodView: React.FC<UnifiedSevenMethodViewProps> = ({
  trackTitle,
  artist,
  bpm,
  key,
  durationSeconds,
  hasUploadedAudio,
  isAnalyzing,
  audioBuffer,
  waveformPeaks,
  liveAnalysis,
  unifiedResult,
  onUploadFile,
  onNavigateToMethod,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const methodKeys: Array<'method1' | 'method2' | 'method3' | 'method4' | 'method5' | 'method6'> = [
    'method1',
    'method2',
    'method3',
    'method4',
    'method5',
    'method6',
  ];

  // Trigger file picker strictly on left mouse click (button === 0) or keyboard activation
  const handleUploadButtonClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (e.button === 0) {
      setUploadError(null);
      fileInputRef.current?.click();
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset input value immediately so re-uploading or testing modified files with same name always fires onChange
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('audio/') && !/\.(mp3|wav|flac|ogg|m4a|aac)$/i.test(file.name)) {
      setUploadError('Please select a valid audio file (.mp3, .wav, .flac, .ogg, .m4a).');
      return;
    }
    onUploadFile(file);
  };

  // Determine the values to show in the 7 output segments (live backend scores take priority)
  const getMethodScore = (id: 'method1' | 'method2' | 'method3' | 'method4' | 'method5' | 'method6') => {
    if (liveAnalysis) {
      return liveAnalysis.methodScores[id];
    }
    return unifiedResult.resultsByMethod[id].riskPercentage;
  };

  const combinedRisk = liveAnalysis ? liveAnalysis.combinedRisk : unifiedResult.overallConsensusRisk;
  const youtubeRisk = liveAnalysis ? liveAnalysis.youtubeRisk : unifiedResult.youtubeConsensusRisk;
  const dspRisk = liveAnalysis ? liveAnalysis.dspRisk : unifiedResult.dspConsensusRisk;

  const getScoreColorClass = (pct: number) => {
    if (pct >= 70) return 'text-red-600';
    if (pct >= 40) return 'text-orange-600';
    return 'text-emerald-600';
  };

  const getRiskStatusLabel = (pct: number) => {
    if (pct >= 75) return 'High Copyright Claim Risk';
    if (pct >= 45) return 'Moderate / Derivative Similarity Flag';
    if (pct >= 20) return 'Low-Moderate / Partial Pattern Match';
    return 'Safe / Low Infringement Risk';
  };

  return (
    <div className="space-y-8 bg-white text-black">
      {/* Top Hero & Left-Click Upload Audio Card */}
      <div className="p-6 sm:p-8 rounded-2xl bg-white border border-neutral-200 shadow-xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="text-xs font-hud text-orange-600 font-bold flex items-center gap-2">
              <Cpu className="w-4 h-4 text-orange-600" />
              <span>koomRo · 6 Acoustic Signal Methods + Combined Deep Attention Fusion</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-gaming font-bold text-black tracking-tight flex items-center gap-3 flex-wrap">
              <span className="koomro-logo-box text-sm py-1 px-3">
                <span className="koomro-logo-text text-xl">koomRo</span>
              </span>
              <span>Seven-Method AI Music Risk Detector</span>
            </h1>
            <p className="text-xs sm:text-sm text-neutral-700 max-w-3xl leading-relaxed">
              Left-click <strong>Upload Audio</strong> to scan your track across all 7 signal methods against the reference catalog. Your audio is analyzed ephemerally in memory and <strong>never stored in your browser</strong>.
            </p>
          </div>

          {/* Left-Click Upload Audio Button */}
          <div className="shrink-0 flex flex-col items-start lg:items-end gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*,.mp3,.wav,.flac,.ogg,.m4a,.aac"
              className="hidden"
              onChange={handleFileInputChange}
            />
            <button
              type="button"
              onClick={handleUploadButtonClick}
              disabled={isAnalyzing}
              className="px-7 py-3.5 text-sm font-hud font-bold rounded-xl bg-orange-600 hover:bg-orange-700 active:bg-orange-800 disabled:opacity-60 text-white transition-colors flex items-center gap-2.5 shadow-sm cursor-pointer"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Analyzing 7 Audio Signals...</span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  <span>Upload Audio</span>
                </>
              )}
            </button>
            <span className="text-[11px] font-mono text-neutral-500">
              Supports MP3, WAV, FLAC, OGG, M4A · Ephemeral Session
            </span>
          </div>
        </div>

        {uploadError && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}

        {liveAnalysis?.statusMessage && (
          <div
            className={`p-3 rounded-lg border text-xs font-mono flex items-center gap-2 ${
              liveAnalysis.sourceMode === 'backend'
                ? 'bg-orange-50 border-orange-200 text-black'
                : 'bg-amber-50 border-amber-300 text-amber-900'
            }`}
          >
            <AlertCircle className="w-4 h-4 text-orange-600 shrink-0" />
            <span>{liveAnalysis.statusMessage}</span>
          </div>
        )}
      </div>

      {/* Prompt before first upload */}
      {!hasUploadedAudio && !isAnalyzing && (
        <div className="p-10 rounded-2xl bg-neutral-50 border-2 border-dashed border-neutral-300 text-center space-y-3">
          <div className="w-12 h-12 rounded-xl bg-orange-600 text-white flex items-center justify-center mx-auto">
            <Upload className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-gaming font-bold text-orange-600">
            No Audio Uploaded Yet
          </h2>
          <p className="text-xs sm:text-sm text-neutral-700 max-w-xl mx-auto leading-relaxed">
            Left-click the <strong>Upload Audio</strong> button above to choose an audio file from your computer. Upon upload, you will immediately see its <strong>Audio Waveform Graph</strong>, the <strong>6 individual signal method results</strong>, and the <strong>7th Combined Music Risk Detection</strong> frame below.
          </p>
        </div>
      )}

      {/* Results Output Section: Shown upon uploading an audio file */}
      {(hasUploadedAudio || isAnalyzing) && (
        <div className="space-y-8">
          {/* 1. Audio Waveform Graph */}
          <WaveformMatchViewer
            currentTrackTitle={trackTitle}
            currentArtist={artist}
            durationSeconds={liveAnalysis?.durationSeconds || durationSeconds}
            detectedBpm={liveAnalysis?.detectedBpm || bpm}
            detectedKey={key}
            audioBuffer={audioBuffer}
            peaks={liveAnalysis?.waveformPeaks?.length ? liveAnalysis.waveformPeaks : waveformPeaks}
            topMatchedCatalogTrack={liveAnalysis?.topMatchedTrack}
          />

          {/* 2. THE 6 SINGLE-METHOD SEGMENTS */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h2 className="text-lg font-bold tracking-tight flex items-center gap-2 font-gaming text-orange-600">
                <Activity className="w-5 h-5 text-orange-600" />
                <span>6 Single Acoustic Signal Methods (Individual Outputs)</span>
              </h2>
              <span className="text-xs font-mono text-neutral-600">
                {liveAnalysis?.sourceMode === 'backend'
                  ? `Matched vs: ${liveAnalysis.topMatchedTrack} (${liveAnalysis.matchedTrackBpm} BPM)`
                  : 'Web Audio Local Waveform Preview'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {methodKeys.map((id) => {
                const descriptor = METHOD_DESCRIPTORS[id];
                const scorePct = getMethodScore(id);
                const res = unifiedResult.resultsByMethod[id];

                return (
                  <div
                    key={id}
                    className="p-5 rounded-xl bg-white border border-neutral-200 hover:border-orange-500 transition-colors flex flex-col justify-between space-y-4 shadow-xs"
                  >
                    <div>
                      {/* Segment Header */}
                      <div className="flex items-start justify-between gap-2 pb-3 border-b border-neutral-200">
                        <div>
                          <span className="text-[10px] font-mono text-orange-600 font-bold block uppercase">
                            METHOD #{descriptor.methodNumber} · SINGLE SIGNAL
                          </span>
                          <h3 className="text-sm font-bold text-black tracking-tight font-hud">
                            {descriptor.officialName}
                          </h3>
                          <div className="text-[11px] text-neutral-600 font-mono truncate max-w-[210px]">
                            {descriptor.aiType}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onNavigateToMethod(id)}
                          title="Inspect Method Details & Formula"
                          className="w-7 h-7 rounded bg-neutral-100 hover:bg-orange-600 hover:text-white text-black transition-colors flex items-center justify-center shrink-0"
                        >
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Large Single-Method Similarity / Risk Output */}
                      <div className="mt-4 p-4 rounded-lg bg-neutral-50 border border-neutral-200 flex items-baseline justify-between">
                        <div>
                          <span className="text-[11px] font-mono text-neutral-600 block">
                            Method #{descriptor.methodNumber} Risk Match
                          </span>
                          <span className={`text-3xl font-extrabold font-mono tabular-nums ${getScoreColorClass(scorePct)}`}>
                            {scorePct.toFixed(1)}%
                          </span>
                        </div>
                        <span className="text-[11px] font-mono text-neutral-700 font-semibold text-right">
                          {getRiskStatusLabel(scorePct).split('/')[0]}
                        </span>
                      </div>

                      {/* Progress Bar */}
                      <div className="mt-3 w-full h-2 bg-neutral-100 rounded-full overflow-hidden border border-neutral-200">
                        <div
                          className={`h-full transition-all duration-500 ${
                            scorePct >= 70 ? 'bg-red-600' : scorePct >= 40 ? 'bg-orange-600' : 'bg-emerald-600'
                          }`}
                          style={{ width: `${Math.min(100, Math.max(2, scorePct))}%` }}
                        />
                      </div>

                      {/* Method Description */}
                      <p className="mt-3 text-[11px] text-neutral-700 leading-relaxed line-clamp-2">
                        {descriptor.tagline}
                      </p>
                    </div>

                    {/* Footer Telemetry */}
                    <div className="pt-3 border-t border-neutral-200 flex items-center justify-between text-[10px] font-mono text-neutral-600">
                      <span>{descriptor.techStackBackend.slice(0, 2).join(' · ')}</span>
                      <span className="text-orange-600 font-bold">{res.processingTimeMs} ms</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. METHOD 7 BIG FRAME BELOW THE 6 SEGMENTS */}
          <div className="p-6 sm:p-10 rounded-2xl bg-white border-2 border-orange-600 shadow-md space-y-8">
            <div className="text-center space-y-3 border-b border-neutral-200 pb-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-xs font-mono font-bold text-orange-600 uppercase">
                <ShieldCheck className="w-4 h-4" />
                <span>Method 7 · Multi-Signal Deep Attention Fusion Frame</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-gaming font-bold text-black">
                Combined Music Risk Detection is{' '}
                <span className={`text-4xl sm:text-5xl font-extrabold font-mono tabular-nums ${getScoreColorClass(combinedRisk)}`}>
                  {combinedRisk.toFixed(1)}%
                </span>
              </h2>

              <p className="text-xs sm:text-sm text-neutral-700 max-w-2xl mx-auto">
                Status: <strong className="text-black">{getRiskStatusLabel(combinedRisk)}</strong>
                {liveAnalysis?.topMatchedTrack && (
                  <>
                    {' '}· Closest Catalog Track: <strong className="text-orange-600">{liveAnalysis.topMatchedTrack}</strong>
                    {' '}· Neural Attention Similarity: <strong className="text-black">{liveAnalysis.neuralSimilarity.toFixed(1)}%</strong>
                  </>
                )}
              </p>
            </div>

            {/* Two Clear Platform Risk Segments inside the Method 7 Big Frame */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Segment A: YouTube Copyright Risk Match */}
              <div className="p-6 rounded-xl bg-neutral-50 border border-neutral-200 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-lg bg-white border border-neutral-200 flex items-center justify-center">
                      <Youtube className="w-5 h-5 text-red-600" />
                    </span>
                    <div>
                      <h3 className="text-base font-gaming font-bold text-orange-600">
                        YouTube Copyright Risk Match
                      </h3>
                      <span className="text-xs text-neutral-600 font-mono">
                        YouTube Content ID Claim Probability
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-baseline gap-3 pt-2">
                  <span className={`text-5xl sm:text-6xl font-extrabold font-mono tabular-nums ${getScoreColorClass(youtubeRisk)}`}>
                    {youtubeRisk.toFixed(1)}%
                  </span>
                  <span className="text-xs font-mono text-neutral-700 font-semibold">
                    {youtubeRisk >= 50 ? 'Content ID Claim Flagged' : 'Low Content ID Claim Risk'}
                  </span>
                </div>

                <div className="w-full h-3 bg-white rounded-full overflow-hidden border border-neutral-300">
                  <div
                    className={`h-full transition-all duration-500 ${
                      youtubeRisk >= 70 ? 'bg-red-600' : youtubeRisk >= 40 ? 'bg-orange-600' : 'bg-emerald-600'
                    }`}
                    style={{ width: `${Math.min(100, Math.max(3, youtubeRisk))}%` }}
                  />
                </div>

                <p className="text-xs text-neutral-700 leading-relaxed">
                  Weighted primarily across Chroma pitch melody, Log-Mel spectrogram, MFCC vocal timbre, Tonnetz harmony, and Method 7 neural attention embeddings.
                </p>
              </div>

              {/* Segment B: Music Distribution Platforms (DSP) Risk Match */}
              <div className="p-6 rounded-xl bg-neutral-50 border border-neutral-200 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-lg bg-white border border-neutral-200 flex items-center justify-center">
                      <Disc3 className="w-5 h-5 text-orange-600" />
                    </span>
                    <div>
                      <h3 className="text-base font-gaming font-bold text-orange-600">
                        Music Distribution Platforms Risk
                      </h3>
                      <span className="text-xs text-neutral-600 font-mono">
                        Spotify, Apple Music, DistroKid & TuneCore
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-baseline gap-3 pt-2">
                  <span className={`text-5xl sm:text-6xl font-extrabold font-mono tabular-nums ${getScoreColorClass(dspRisk)}`}>
                    {dspRisk.toFixed(1)}%
                  </span>
                  <span className="text-xs font-mono text-neutral-700 font-semibold">
                    {dspRisk >= 70 ? 'High Store Rejection Risk' : dspRisk >= 40 ? 'Medium / Review Needed' : 'Cleared for Store Delivery'}
                  </span>
                </div>

                <div className="w-full h-3 bg-white rounded-full overflow-hidden border border-neutral-300">
                  <div
                    className={`h-full transition-all duration-500 ${
                      dspRisk >= 70 ? 'bg-red-600' : dspRisk >= 40 ? 'bg-orange-600' : 'bg-emerald-600'
                    }`}
                    style={{ width: `${Math.min(100, Math.max(3, dspRisk))}%` }}
                  />
                </div>

                <p className="text-xs text-neutral-700 leading-relaxed">
                  Weighted heavily across Tempogram rhythm/BPM grid, MFCC master timbre, Spectral Contrast mastering profile, Log-Mel envelope, and Method 7 neural attention.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
