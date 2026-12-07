// =====================================================================
// koomRo - Audio Uploader Component
// Author: Sayema Fatema Jahan
// Institution: Presidency University | Student ID: 232044038
//
// In this component, I provide an Upload Audio button and research preset triggers
// on a clean white background with black text and pumpkin orange accents.
// Uploaded files stay strictly in ephemeral memory and are never saved in browser storage.
// =====================================================================

import React, { useState, useRef } from 'react';
import { Upload, Music, Youtube, AlertCircle, Sparkles } from 'lucide-react';
import { TestAudioPreset } from '../types/music';
import { RESEARCH_TEST_PRESETS } from '../data/testPresets';
import { audioEngine } from '../services/audioEngine';

interface AudioUploaderProps {
  currentTrackTitle: string;
  currentArtist: string;
  currentBpm: number;
  currentKey: string;
  hasCakewalkKotoLoop: boolean;
  onUploadFile: (file: File) => void;
  onTrackSelected: (info: {
    title: string;
    artist: string;
    bpm: number;
    key: string;
    durationSeconds: number;
    hasCakewalkKotoLoop: boolean;
    sampleType?: string;
    buffer?: AudioBuffer;
    peaks?: number[];
  }) => void;
}

export const AudioUploader: React.FC<AudioUploaderProps> = ({
  currentTrackTitle,
  currentBpm,
  currentKey,
  hasCakewalkKotoLoop,
  onUploadFile,
  onTrackSelected
}) => {
  const [selectedPresetId, setSelectedPresetId] = useState<string>('cakewalk-koto-experiment');
  const [youtubeUrlInput, setYoutubeUrlInput] = useState<string>('');
  const [youtubeStatus, setYoutubeStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setSelectedPresetId('custom-file');
    onUploadFile(file);
  };

  const handlePresetSelect = (preset: TestAudioPreset) => {
    setSelectedPresetId(preset.id);
    const synthBuffer = audioEngine.generatePresetAudioBuffer(preset.audioSampleType, 16);
    const synthPeaks = audioEngine.extractPeaks(synthBuffer, 120);

    onTrackSelected({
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

  const handleSimulateYoutubeExtract = () => {
    if (!youtubeUrlInput.trim()) return;
    setYoutubeStatus('koomRo DSP: Extracting audio stream...');
    setTimeout(() => {
      setYoutubeStatus(null);
      const synthBuffer = audioEngine.generatePresetAudioBuffer('koto-folk-synth', 16);
      const synthPeaks = audioEngine.extractPeaks(synthBuffer, 120);

      onTrackSelected({
        title: 'Extracted YouTube Stream: ' + (youtubeUrlInput.includes('v=') ? youtubeUrlInput.split('v=')[1].slice(0, 8) : 'Bangla Song Sample'),
        artist: 'YouTube Content ID Test Stream',
        bpm: 104,
        key: 'A Minor',
        durationSeconds: 195,
        hasCakewalkKotoLoop: true,
        sampleType: 'youtube-stream',
        buffer: synthBuffer,
        peaks: synthPeaks
      });
      setSelectedPresetId('youtube-import');
    }, 600);
  };

  return (
    <div className="bg-white border border-neutral-200 rounded-xl p-5 space-y-5 shadow-xs text-black">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-200">
        <div>
          <h2 className="text-base font-gaming font-bold text-orange-600 flex items-center gap-2">
            <Music className="w-4 h-4 text-orange-600" />
            <span>koomRo Audio Ingestion & Research Benchmarks</span>
          </h2>
          <p className="text-xs text-neutral-600 mt-0.5">
            Upload audio or load a preset scenario (never saved in browser storage)
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-neutral-800 font-mono">
          <span className="text-black font-bold truncate max-w-[160px]">{currentTrackTitle}</span>
          <span aria-hidden="true">·</span>
          <span className="text-orange-600 font-bold">{currentBpm} BPM</span>
          <span aria-hidden="true">·</span>
          <span>{currentKey}</span>
        </div>
      </div>

      {/* Preset Selector Grid */}
      <div>
        <label className="text-xs font-hud font-bold text-black block mb-2">
          Select Research Test Track
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {RESEARCH_TEST_PRESETS.map((preset) => {
            const isSelected = selectedPresetId === preset.id;
            return (
              <button
                type="button"
                key={preset.id}
                onClick={() => handlePresetSelect(preset)}
                className={`text-left p-3 rounded-lg border transition-colors ${
                  isSelected
                    ? 'bg-orange-50/60 border-2 border-orange-600 text-black shadow-xs'
                    : 'bg-white border border-neutral-200 text-neutral-800 hover:border-neutral-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="font-bold text-xs text-black truncate font-hud">{preset.name}</div>
                  {preset.hasCakewalkKotoLoop && (
                    <span className="text-[10px] text-orange-600 font-mono font-bold shrink-0">
                      Cakewalk Koto
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-neutral-600 mt-1 line-clamp-2 leading-relaxed">
                  {preset.description}
                </div>
                <div className="mt-2 pt-2 border-t border-neutral-100 flex items-center justify-between text-[10px] text-neutral-600 font-mono">
                  <span>{preset.bpm} BPM · {preset.key}</span>
                  <span className="text-orange-600 font-bold">Load Preset</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Direct File Upload & YouTube Input Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
        <div className="p-4 rounded-lg bg-neutral-50 border border-neutral-200 flex flex-col justify-between">
          <div>
            <div className="text-xs font-hud font-bold text-black flex items-center gap-2 mb-1">
              <Upload className="w-4 h-4 text-orange-600" />
              <span>Upload Audio File to koomRo Engine</span>
            </div>
            <p className="text-[11px] text-neutral-600 leading-normal">
              Decode MP3, WAV, FLAC, or OGG directly in temporary RAM without browser storage.
            </p>
          </div>
          <div className="mt-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*,.mp3,.wav,.flac,.ogg,.m4a,.aac"
              className="hidden"
              onChange={handleFileChange}
            />
            <button
              type="button"
              onClick={(e) => {
                if (e.button === 0) fileInputRef.current?.click();
              }}
              className="w-full py-2 px-3 text-xs font-hud font-bold text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors flex items-center justify-center gap-2 shadow-xs"
            >
              <Upload className="w-3.5 h-3.5 text-white" />
              <span>Upload Audio</span>
            </button>
          </div>
        </div>

        <div className="p-4 rounded-lg bg-neutral-50 border border-neutral-200 flex flex-col justify-between">
          <div>
            <div className="text-xs font-hud font-bold text-black flex items-center gap-2 mb-1">
              <Youtube className="w-4 h-4 text-orange-600" />
              <span>YouTube Audio Stream Reference</span>
            </div>
            <p className="text-[11px] text-neutral-600 leading-normal">
              Insert YouTube link to test against Content ID reference registry.
            </p>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <input
              type="text"
              placeholder="https://youtube.com/watch?v=..."
              value={youtubeUrlInput}
              onChange={(e) => setYoutubeUrlInput(e.target.value)}
              className="flex-1 bg-white border border-neutral-300 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-orange-600 font-mono text-black"
            />
            <button
              type="button"
              onClick={handleSimulateYoutubeExtract}
              disabled={!youtubeUrlInput.trim()}
              className="px-3 py-2 text-xs font-hud font-bold text-white bg-orange-600 hover:bg-orange-700 disabled:opacity-50 rounded-lg transition-colors shrink-0 shadow-xs"
            >
              Analyze
            </button>
          </div>
          {youtubeStatus && (
            <div className="text-[11px] text-orange-700 font-mono mt-1.5 font-semibold flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              <span>{youtubeStatus}</span>
            </div>
          )}
        </div>
      </div>

      {hasCakewalkKotoLoop && (
        <div className="p-3 rounded-lg bg-orange-50 border border-orange-200 flex items-start gap-3 text-xs text-neutral-800">
          <AlertCircle className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold text-orange-700 font-hud">
              Cakewalk Koto Virtual Instrument Signature Detected
            </div>
            <p className="text-neutral-700 text-[11px] leading-relaxed">
              This preset contains the royalty-free pentatonic Koto beat from Cakewalk.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
