// =====================================================================
// koomRo - Seven-Method AI Music Risk Detector
// Main Dashboard Application
// Author: Sayema Fatema Jahan
// Institution: Presidency University | Student ID: 232044038
//
// In this main dashboard, I orchestrate the user interaction for my thesis:
// "Development of AI-Based Copyright Music Claim Detection System Using
// Multi-Signal Neural Audio Processing". Uploaded audio files stay purely
// in volatile React RAM (never persisted in browser storage) and are sent
// directly to my Python FastAPI neural backend for 7-method analysis.
// =====================================================================

import React, { useState, useMemo } from 'react';
import { Header } from './components/Header';
import { DatabaseBrowser1000 } from './components/DatabaseBrowser1000';
import { CodeLabInspector } from './components/CodeLabInspector';
import { ClearanceReportModal } from './components/ClearanceReportModal';
import { MethodWebsiteView } from './components/MethodWebsiteView';
import { UnifiedSevenMethodView } from './components/UnifiedSevenMethodView';

import { BangladeshiSong, DetectionMethod, AlgorithmParams } from './types/music';
import { MethodId, LiveBackendAnalysisResult } from './types/sevenMethods';
import { BANGALORE_CATALOG_1000 } from './data/bangladeshiSongs1000';
import { RESEARCH_TEST_PRESETS } from './data/testPresets';
import { runCopyrightRiskAnalysis, AnalyzerInput } from './services/analyzerLogic';
import { executeMethodSimulation, executeUnifiedSevenMethods } from './services/sevenMethodsEngine';
import { audioEngine } from './services/audioEngine';
import { Layers } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'methods_suite' | 'database' | 'code-lab'>('methods_suite');
  const [selectedMethodId, setSelectedMethodId] = useState<MethodId>('method7_unified');
  const [isReportOpen, setIsReportOpen] = useState<boolean>(false);

  // Ephemeral track state (kept strictly in RAM — never saved in browser storage)
  const [hasUploadedAudio, setHasUploadedAudio] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [trackTitle, setTrackTitle] = useState<string>('No Audio Uploaded');
  const [artist, setArtist] = useState<string>('Independent Artist');
  const [bpm, setBpm] = useState<number>(102);
  const [key, setKey] = useState<string>('Detected on Backend');
  const [durationSeconds, setDurationSeconds] = useState<number>(30);
  const [hasCakewalkKotoLoop, setHasCakewalkKotoLoop] = useState<boolean>(false);
  const [sampleType, setSampleType] = useState<string | undefined>(undefined);
  const [currentBuffer, setCurrentBuffer] = useState<AudioBuffer | null>(null);
  const [currentPeaks, setCurrentPeaks] = useState<number[]>([]);
  const [liveAnalysis, setLiveAnalysis] = useState<LiveBackendAnalysisResult | null>(null);

  // Algorithm parameters
  const [detectionMethod] = useState<DetectionMethod>('hybrid');
  const [params] = useState<AlgorithmParams>({
    cakewalkKotoFilterEnabled: true,
    kotoSuppressionDb: 24,
    neuralCosineThreshold: 0.82,
    stemSeparationVocalWeight: 0.65,
    stemSeparationRhythmWeight: 0.10,
    blockchainMerkleTolerance: 0.05,
    fftWindowSize: 2048
  });

  const [catalogSongs, setCatalogSongs] = useState<BangladeshiSong[]>(BANGALORE_CATALOG_1000);

  // Real-time copyright risk breakdown for clearance report modal
  const riskAnalysis = useMemo(() => {
    const input: AnalyzerInput = {
      title: trackTitle,
      artist,
      bpm,
      key,
      durationSeconds,
      hasCakewalkKotoLoop,
      sampleType,
      detectionMethod,
      params
    };
    const base = runCopyrightRiskAnalysis(input);
    if (liveAnalysis) {
      return {
        ...base,
        youtubeRiskPercentage: Math.round(liveAnalysis.youtubeRisk),
        dspRiskPercentage: Math.round(liveAnalysis.dspRisk),
      };
    }
    return base;
  }, [trackTitle, artist, bpm, key, durationSeconds, hasCakewalkKotoLoop, sampleType, detectionMethod, params, liveAnalysis]);

  // Unified Multi-Signal Simulation Output (used when inspecting presets or offline fallback)
  const unifiedSevenMethodResult = useMemo(() => {
    return executeUnifiedSevenMethods({
      trackTitle,
      artist,
      bpm,
      key,
      durationSeconds,
      hasCakewalkKotoLoop,
      sampleType,
      dawFilterEnabled: params.cakewalkKotoFilterEnabled
    });
  }, [trackTitle, artist, bpm, key, durationSeconds, hasCakewalkKotoLoop, sampleType, params.cakewalkKotoFilterEnabled]);

  const currentSingleMethodResult = useMemo(() => {
    const base = executeMethodSimulation(selectedMethodId, {
      trackTitle,
      artist,
      bpm,
      key,
      durationSeconds,
      hasCakewalkKotoLoop,
      sampleType,
      dawFilterEnabled: params.cakewalkKotoFilterEnabled
    });
    if (liveAnalysis && selectedMethodId !== 'method7_unified') {
      const score = liveAnalysis.methodScores[selectedMethodId];
      return {
        ...base,
        riskPercentage: score,
        youtubeRiskPercentage: score,
        dspRiskPercentage: score,
        detectedFeatures: {
          ...base.detectedFeatures,
          tempoBpm: liveAnalysis.detectedBpm,
        },
        explanation: `[Live Python AI Engine Output] Computed ${score.toFixed(1)}% signal similarity against top matched reference "${liveAnalysis.topMatchedTrack}".`,
      };
    }
    return base;
  }, [selectedMethodId, trackTitle, artist, bpm, key, durationSeconds, hasCakewalkKotoLoop, sampleType, params.cakewalkKotoFilterEnabled, liveAnalysis]);

  /**
   * Handles uploading an audio file strictly in RAM (no browser storage) and
   * dispatches it to the FastAPI 7-Method AI Backend for genuine neural/DSP scoring.
   */
  const handleUploadFile = async (file: File) => {
    setIsAnalyzing(true);
    setHasUploadedAudio(true);
    setLiveAnalysis(null);
    audioEngine.stop();

    const cleanName = file.name.replace(/\.[^/.]+$/, '');
    setTrackTitle(cleanName);
    setArtist('Uploaded Query Track (Ephemeral RAM)');
    setHasCakewalkKotoLoop(false);
    setSampleType('user-upload');

    let decodedBuffer: AudioBuffer | null = null;
    let decodedPeaks: number[] = [];

    try {
      const decoded = await audioEngine.decodeAudioFile(file);
      decodedBuffer = decoded.buffer;
      decodedPeaks = decoded.peaks;
      setCurrentBuffer(decodedBuffer);
      setCurrentPeaks(decodedPeaks);
      setDurationSeconds(Math.round(decodedBuffer.duration));
    } catch (err) {
      console.error('Browser WebAudio decode warning:', err);
      setCurrentBuffer(null);
      setCurrentPeaks([]);
    }

    // Call Python FastAPI backend (/api/analyze)
    const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
    const apiKey = import.meta.env.VITE_KOOMRO_API_KEY || 'koomro_sec_232044038_sfj_presidency';

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(`${apiUrl}/api/analyze`, {
        method: 'POST',
        headers: {
          'koomro-api-key': apiKey,
        },
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        const r = data.results;
        const m = r.methods;
        const m7 = m.method7_unified;

        setBpm(Math.round(r.detected_bpm || 120));
        setKey('Multi-Signal Profile');
        if (!decodedPeaks.length && Array.isArray(r.waveform_peaks)) {
          setCurrentPeaks(r.waveform_peaks);
        }

        setLiveAnalysis({
          filename: data.filename || file.name,
          topMatchedTrack: r.top_matched_catalog_track || 'Reference Catalog',
          matchedTrackBpm: r.matched_track_bpm || 0,
          detectedBpm: r.detected_bpm || 120,
          durationSeconds: r.duration_seconds || decodedBuffer?.duration || 30,
          waveformPeaks: decodedPeaks.length ? decodedPeaks : (r.waveform_peaks || []),
          methodScores: {
            method1: Number(m.method1.score),
            method2: Number(m.method2.score),
            method3: Number(m.method3.score),
            method4: Number(m.method4.score),
            method5: Number(m.method5.score),
            method6: Number(m.method6.score),
          },
          combinedRisk: Number(m7.combined_risk ?? r.overall_copyright_risk),
          youtubeRisk: Number(m7.youtube_risk ?? r.youtube_risk_percentage),
          dspRisk: Number(m7.dsp_risk ?? r.dsp_risk_percentage),
          neuralSimilarity: Number(m7.neural_similarity ?? 0),
          youtubeFlag: Boolean(r.youtube_content_id_flag),
          dspStrikeRisk: r.distribution_strike_risk || 'Low',
          sourceMode: 'backend',
          statusMessage: `✓ Live 7-Signal AI Inference Complete for "${file.name}" against Reference Catalog (closest: ${r.top_matched_catalog_track}).`,
        });
      } else {
        const errText = await response.text();
        setLiveAnalysis({
          filename: file.name,
          topMatchedTrack: 'Backend Error',
          matchedTrackBpm: 0,
          detectedBpm: 120,
          durationSeconds: decodedBuffer?.duration || 30,
          waveformPeaks: decodedPeaks,
          methodScores: { method1: 0, method2: 0, method3: 0, method4: 0, method5: 0, method6: 0 },
          combinedRisk: 0,
          youtubeRisk: 0,
          dspRisk: 0,
          neuralSimilarity: 0,
          youtubeFlag: false,
          dspStrikeRisk: 'Low',
          sourceMode: 'offline-fallback',
          statusMessage: `Backend returned HTTP ${response.status}: ${errText}. Please check python app.py.`,
        });
      }
    } catch {
      // Backend offline fallback: preserve real waveform graph and show explicit start instructions
      setLiveAnalysis({
        filename: file.name,
        topMatchedTrack: 'Python Backend Offline',
        matchedTrackBpm: 0,
        detectedBpm: 120,
        durationSeconds: decodedBuffer?.duration || 30,
        waveformPeaks: decodedPeaks,
        methodScores: { method1: 0, method2: 0, method3: 0, method4: 0, method5: 0, method6: 0 },
        combinedRisk: 0,
        youtubeRisk: 0,
        dspRisk: 0,
        neuralSimilarity: 0,
        youtubeFlag: false,
        dspStrikeRisk: 'Low',
        sourceMode: 'offline-fallback',
        statusMessage: 'Python AI Backend (port 8000) is offline! Waveform decoded in browser RAM, but run "python app.py" in ai_engine to calculate genuine 7-method copyright match percentages.',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleTrackSelected = (info: {
    title: string;
    artist: string;
    bpm: number;
    key: string;
    durationSeconds: number;
    hasCakewalkKotoLoop: boolean;
    sampleType?: string;
    buffer?: AudioBuffer;
    peaks?: number[];
  }) => {
    setHasUploadedAudio(true);
    setLiveAnalysis(null);
    setTrackTitle(info.title);
    setArtist(info.artist);
    setBpm(info.bpm);
    setKey(info.key);
    setDurationSeconds(info.durationSeconds);
    setHasCakewalkKotoLoop(info.hasCakewalkKotoLoop);
    setSampleType(info.sampleType);
    if (info.buffer) setCurrentBuffer(info.buffer);
    if (info.peaks) setCurrentPeaks(info.peaks);
  };

  const handleSelectTrackPreset = (presetId: string) => {
    const preset = RESEARCH_TEST_PRESETS.find(p => p.id === presetId) || RESEARCH_TEST_PRESETS[0];
    const synthBuffer = audioEngine.generatePresetAudioBuffer(preset.audioSampleType, 16);
    const synthPeaks = audioEngine.extractPeaks(synthBuffer, 120);

    handleTrackSelected({
      title: preset.name,
      artist: preset.artist,
      bpm: preset.bpm,
      key: preset.key,
      durationSeconds: preset.durationSeconds,
      hasCakewalkKotoLoop: preset.hasCakewalkKotoLoop,
      sampleType: preset.audioSampleType,
      buffer: synthBuffer,
      peaks: synthPeaks
    });
  };

  const handleAddSong = (newSong: BangladeshiSong) => {
    setCatalogSongs(prev => [newSong, ...prev]);
  };

  const handleAnalyzeAgainstSong = (song: BangladeshiSong) => {
    setHasUploadedAudio(true);
    setLiveAnalysis(null);
    setTrackTitle(`Match Test vs: ${song.title}`);
    setArtist(`Target: ${song.artist}`);
    setBpm(song.bpm);
    setKey(song.key);
    setDurationSeconds(song.durationSeconds);
    setHasCakewalkKotoLoop(song.containsKnownDAWLoop);
    setSampleType('custom-target');
    setActiveTab('methods_suite');
  };

  const methodTabs = [
    { id: 'method7_unified' as MethodId, label: '7. Multi-Signal Attention Fusion', badge: 'Master Suite' },
    { id: 'method1' as MethodId, label: '1. Chroma CQT Harmonic', badge: 'Melody & Chords' },
    { id: 'method2' as MethodId, label: '2. Log-Mel Spectrogram', badge: 'Time-Frequency' },
    { id: 'method3' as MethodId, label: '3. MFCC Timbre Discriminator', badge: 'Vocal / Stem' },
    { id: 'method4' as MethodId, label: '4. Tempogram Metric', badge: 'Rhythm & Beats' },
    { id: 'method5' as MethodId, label: '5. Tonnetz Centroid', badge: 'Tonal Space' },
    { id: 'method6' as MethodId, label: '6. Spectral Contrast', badge: 'Acoustic Texture' },
  ];

  return (
    <div className="min-h-screen bg-white text-black flex flex-col font-sans selection:bg-orange-600 selection:text-white">
      <Header
        activeTab={activeTab === 'methods_suite' ? 'analyzer' : (activeTab === 'database' ? 'database' : 'code-lab')}
        onTabChange={(tab) => {
          if (tab === 'analyzer' || tab === 'methods') setActiveTab('methods_suite');
          else if (tab === 'database') setActiveTab('database');
          else if (tab === 'code-lab') setActiveTab('code-lab');
        }}
        onOpenReport={() => setIsReportOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {activeTab === 'methods_suite' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-hud text-black">
              <span className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-orange-600" />
                <span className="font-bold">Select 7-Signal Acoustic Method to Inspect:</span>
              </span>
              <span className="text-neutral-500 hidden sm:inline">
                View all 7 segments together in Master Suite or inspect an individual pipeline
              </span>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {methodTabs.map((m) => {
                const isSelected = selectedMethodId === m.id;
                return (
                  <button
                    type="button"
                    key={m.id}
                    onClick={() => setSelectedMethodId(m.id)}
                    className={`px-3 py-2 rounded-lg text-xs font-hud transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 ${
                      isSelected
                        ? 'bg-neutral-100 text-black font-bold border-2 border-orange-600 shadow-xs'
                        : 'bg-white text-black hover:bg-neutral-50 border border-neutral-300'
                    }`}
                  >
                    <span>{m.label}</span>
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${isSelected ? 'bg-orange-600 text-white font-bold' : 'bg-neutral-100 text-neutral-700'}`}>
                      {m.badge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* View 1: 7th Unified Multi-Signal Master Suite (Upload + Waveform + 6 Segments + Method 7 Big Frame) */}
        {activeTab === 'methods_suite' && selectedMethodId === 'method7_unified' && (
          <UnifiedSevenMethodView
            trackTitle={trackTitle}
            artist={artist}
            bpm={bpm}
            key={key}
            durationSeconds={durationSeconds}
            hasCakewalkKotoLoop={hasCakewalkKotoLoop}
            hasUploadedAudio={hasUploadedAudio}
            isAnalyzing={isAnalyzing}
            audioBuffer={currentBuffer}
            waveformPeaks={currentPeaks}
            liveAnalysis={liveAnalysis}
            unifiedResult={unifiedSevenMethodResult}
            onUploadFile={handleUploadFile}
            onSelectTrackPreset={handleSelectTrackPreset}
            onNavigateToMethod={(id) => setSelectedMethodId(id)}
          />
        )}

        {/* View 2: Standalone Views for Signals 1 through 6 */}
        {activeTab === 'methods_suite' && selectedMethodId !== 'method7_unified' && (
          <MethodWebsiteView
            methodId={selectedMethodId}
            trackTitle={trackTitle}
            artist={artist}
            bpm={bpm}
            key={key}
            hasCakewalkKotoLoop={hasCakewalkKotoLoop}
            result={currentSingleMethodResult}
            onOpenReport={() => setIsReportOpen(true)}
            onSelectTrackPreset={handleSelectTrackPreset}
          />
        )}

        {/* View 3: Catalog Browser */}
        {activeTab === 'database' && (
          <DatabaseBrowser1000
            songs={catalogSongs}
            onAddSong={handleAddSong}
            onAnalyzeAgainstSong={handleAnalyzeAgainstSong}
          />
        )}

        {/* View 4: Code Lab */}
        {activeTab === 'code-lab' && (
          <CodeLabInspector />
        )}
      </main>

      <ClearanceReportModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        trackTitle={trackTitle}
        artist={artist}
        bpm={bpm}
        key={key}
        risk={riskAnalysis}
        filterEnabled={params.cakewalkKotoFilterEnabled}
      />

      <footer className="border-t border-neutral-200 bg-white py-6 mt-12 text-center text-xs text-black font-hud">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="font-semibold text-black flex items-center gap-2">
            <span className="koomro-logo-box text-xs py-0.5 px-2">
              <span className="koomro-logo-text text-sm">koomRo</span>
            </span>
            <span>Seven-Method AI Music Risk Detector</span>
          </div>
          <div className="text-[11px] text-neutral-600 font-mono">
            Multi-Signal Neural Audio Processing Architecture
          </div>
        </div>
      </footer>
    </div>
  );
}
