// =====================================================================
// koomRo - Audio Waveform Graph & Playback Viewer Component
// Author: Sayema Fatema Jahan
// Institution: Presidency University | Student ID: 232044038
//
// In this component, I render an interactive Audio Waveform graph immediately
// upon user audio upload. All waveform buffers remain strictly in browser RAM
// and are never persisted to localStorage, sessionStorage, or IndexedDB.
// =====================================================================

import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Activity, CheckCircle, Zap } from 'lucide-react';
import { RiskBreakdown, MatchedSongResult } from '../types/music';
import { audioEngine } from '../services/audioEngine';

interface WaveformMatchViewerProps {
  currentTrackTitle: string;
  currentArtist: string;
  durationSeconds: number;
  detectedBpm: number;
  detectedKey: string;
  risk?: RiskBreakdown;
  audioBuffer: AudioBuffer | null;
  peaks: number[];
  topMatchedCatalogTrack?: string;
}

export const WaveformMatchViewer: React.FC<WaveformMatchViewerProps> = ({
  currentTrackTitle,
  currentArtist,
  durationSeconds,
  detectedBpm,
  detectedKey,
  risk,
  audioBuffer,
  peaks,
  topMatchedCatalogTrack
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);

  const safeDuration = Math.max(1, durationSeconds || audioBuffer?.duration || 30);

  // Stop playback when the uploaded song changes or component unmounts
  useEffect(() => {
    audioEngine.stop();
    setIsPlaying(false);
    setCurrentTime(0);
    return () => {
      audioEngine.stop();
    };
  }, [audioBuffer, currentTrackTitle]);

  const displayPeaks =
    peaks && peaks.length > 0
      ? peaks
      : Array.from({ length: 120 }, (_, i) =>
          Math.max(0.08, Math.sin(i * 0.2) * 0.35 + Math.cos(i * 0.45) * 0.25 + 0.35)
        );

  const topMatch: MatchedSongResult | undefined = risk?.matchedSongs?.[0];

  const handlePlayToggle = () => {
    if (isPlaying) {
      audioEngine.pause();
      setIsPlaying(false);
    } else {
      const buffer = audioBuffer || audioEngine.generatePresetAudioBuffer('koto-folk-synth', safeDuration);
      audioEngine.playBuffer(
        buffer,
        currentTime,
        (time) => setCurrentTime(time),
        () => {
          setIsPlaying(false);
          setCurrentTime(0);
        }
      );
      setIsPlaying(true);
    }
  };

  const handleReset = () => {
    audioEngine.stop();
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const progress = Math.max(0, Math.min(1, clickX / rect.width));
    const seekTime = progress * safeDuration;
    setCurrentTime(seekTime);

    if (isPlaying) {
      const buffer = audioBuffer || audioEngine.generatePresetAudioBuffer('koto-folk-synth', safeDuration);
      audioEngine.playBuffer(
        buffer,
        seekTime,
        (time) => setCurrentTime(time),
        () => {
          setIsPlaying(false);
          setCurrentTime(0);
        }
      );
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-white border border-neutral-200 rounded-xl p-5 shadow-xs space-y-4 text-black">
      {/* Header with tempo and audio metadata */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-200">
        <div>
          <h3 className="text-sm font-gaming font-bold text-orange-600 flex items-center gap-2">
            <Activity className="w-4 h-4 text-orange-600" />
            <span>Audio Waveform Graph & Amplitude Profile</span>
          </h3>
          <p className="text-xs text-neutral-600 mt-0.5">
            {currentTrackTitle} · {currentArtist} (In-memory session only — not saved in browser)
          </p>
        </div>

        {/* Tempo & Match Badges */}
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
          <div className="text-neutral-800">
            Detected Tempo: <span className="text-orange-600 font-bold">{detectedBpm} BPM</span>
          </div>
          <span className="text-neutral-300">|</span>
          <div className="text-neutral-800">
            Key: <span className="text-black font-bold">{detectedKey}</span>
          </div>
          {topMatchedCatalogTrack && (
            <>
              <span className="text-neutral-300">|</span>
              <div className="text-neutral-800">
                Top Reference: <span className="text-orange-600 font-bold">{topMatchedCatalogTrack}</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Main Interactive Mirror-Symmetry Waveform Graph */}
      <div className="space-y-2">
        <div
          onClick={handleSeek}
          title="Click anywhere on the waveform to seek"
          className="relative h-32 bg-neutral-50 rounded-lg border border-neutral-200 cursor-pointer overflow-hidden select-none"
        >
          {/* Center Zero-Amplitude Baseline */}
          <div className="absolute left-0 right-0 top-1/2 h-px bg-neutral-300 pointer-events-none" />

          {/* Mirror-Amplitude Waveform Bars */}
          <div className="absolute inset-0 flex items-center justify-between px-2 gap-[2px] z-10 pointer-events-none">
            {displayPeaks.map((peak, index) => {
              const barProgress = index / displayPeaks.length;
              const currentProgress = currentTime / safeDuration;
              const isPassed = barProgress <= currentProgress;

              const timeAtBar = barProgress * safeDuration;
              const inMatchSegment = topMatch?.matchSegments?.some(
                (seg) => timeAtBar >= seg.startTime && timeAtBar <= seg.endTime
              );

              let barColor = isPassed ? 'bg-orange-600' : 'bg-neutral-800';
              if (inMatchSegment && !audioBuffer) {
                barColor = isPassed ? 'bg-orange-500' : 'bg-orange-300';
              }

              return (
                <div
                  key={index}
                  className={`w-full rounded-full transition-colors duration-75 ${barColor}`}
                  style={{
                    height: `${Math.max(8, peak * 90)}%`,
                  }}
                />
              );
            })}
          </div>

          {/* Scrubber Playhead Line */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-orange-600 z-20 pointer-events-none"
            style={{ left: `${Math.min(100, (currentTime / safeDuration) * 100)}%` }}
          />
        </div>

        {/* Playback Controls & Legend */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handlePlayToggle}
              className="px-3 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-hud font-bold transition-colors flex items-center gap-1.5 shadow-xs"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Pause' : 'Play Waveform'}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="p-2 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-black border border-neutral-300 transition-colors"
              aria-label="Restart Audio"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <div className="text-neutral-700 font-mono text-xs">
              <span className="text-black font-bold">{formatTime(currentTime)}</span>
              <span className="mx-1">/</span>
              <span>{formatTime(safeDuration)}</span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-[11px] font-mono text-neutral-700">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-neutral-800" />
              <span>Uploaded Waveform Amplitude</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-600" />
              <span>Played Envelope</span>
            </div>
          </div>
        </div>
      </div>

      {/* Optional Collision Callout for Presets */}
      {topMatch && topMatch.matchSegments.length > 0 && !audioBuffer && (
        <div className="p-3 rounded-lg bg-orange-50 border border-orange-200 flex items-center justify-between gap-2 text-xs text-black">
          <span className="flex items-center gap-1.5 font-semibold">
            <Zap className="w-3.5 h-3.5 text-orange-600" />
            Matched Demo Pattern: {topMatch.song.title} ({topMatch.overallMatchPercentage}% Match)
          </span>
        </div>
      )}
      {audioBuffer && (
        <div className="p-2.5 rounded-lg bg-neutral-50 border border-neutral-200 flex items-center gap-2 text-[11px] text-neutral-700 font-mono">
          <CheckCircle className="w-3.5 h-3.5 text-orange-600 shrink-0" />
          <span>
            Live PCM Waveform Decoded ({displayPeaks.length} amplitude windows, {safeDuration.toFixed(1)}s). Processed temporarily in memory — cleared on refresh.
          </span>
        </div>
      )}
    </div>
  );
};
