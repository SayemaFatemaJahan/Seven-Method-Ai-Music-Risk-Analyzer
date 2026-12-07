# =========================================================================================
# koomRo - Seven-Method AI Music Risk Detector
# Multi-Signal Acoustic Feature Extractor (Methods 1 through 6)
# Author: Sayema Fatema Jahan
# Institution: Presidency University | Student ID: 232044038
#
# Why I built this:
# In my thesis, I extract 6 distinct acoustic signals to capture melody, rhythm, timbre,
# and harmony before feeding them into my Method 7 deep attention neural network.
# I also compute calibrated per-method descriptor vectors, detected BPM, and waveform
# amplitude peaks so each of the 6 methods reports genuine mathematical similarity scores.
# =========================================================================================

import librosa
import numpy as np
import torch


def _pool_2d_segments(matrix: np.ndarray, num_bins: int = 16) -> np.ndarray:
    """I pool a 2D time-frequency matrix into fixed temporal segments along the time axis."""
    if matrix.shape[1] < num_bins:
        pad_width = num_bins - matrix.shape[1]
        matrix = np.pad(matrix, ((0, 0), (0, pad_width)), mode="edge")
    splits = np.array_split(matrix, num_bins, axis=1)
    return np.concatenate([seg.mean(axis=1) for seg in splits])


class MultiSignalAudioExtractor:
    """
    I extract 6 distinct acoustic signals from an audio file:
    1. Chroma CQT (Harmonic / Pitch Class)
    2. Mel-Spectrogram (Perceptual Time-Frequency Energy)
    3. MFCC (Timbre / Vocal Formants)
    4. Tempogram (Rhythmic Cadence / Tempo)
    5. Tonnetz (Tonal Centroid Space)
    6. Spectral Contrast (Texture / Brightness)
    """

    def __init__(self, sample_rate=22050, duration=30.0, n_mels=128, n_mfcc=20):
        # I standardize sampling rate and audio duration to ensure uniform tensor dimensions
        self.sr = sample_rate
        self.duration = duration
        self.target_length = int(sample_rate * duration)
        self.n_mels = n_mels
        self.n_mfcc = n_mfcc

    def load_and_preprocess(self, audio_path, return_full_duration=False):
        """I load audio, convert it to mono, resample, pad/trim, and peak-normalize."""
        full_duration = float(librosa.get_duration(path=audio_path))
        y, _ = librosa.load(audio_path, sr=self.sr, mono=True, duration=self.duration)
        if len(y) < self.target_length:
            y = np.pad(y, (0, self.target_length - len(y)), mode="constant")
        else:
            y = y[: self.target_length]

        # I normalize amplitude peaks to [-1.0, 1.0] to prevent volume bias in my neural network
        max_val = float(np.max(np.abs(y)))
        if max_val > 0:
            y = y / max_val

        if return_full_duration:
            return y, full_duration
        return y

    def extract_waveform_peaks(self, y: np.ndarray, num_peaks: int = 120):
        """I downsample the normalized audio waveform into amplitude peaks for frontend graphing."""
        step = max(1, len(y) // num_peaks)
        peaks = []
        for i in range(num_peaks):
            start = i * step
            end = min(start + step, len(y))
            if start >= len(y):
                peaks.append(0.05)
                continue
            peak_val = float(np.max(np.abs(y[start:end])))
            peaks.append(round(min(1.0, max(0.05, peak_val)), 4))
        return peaks

    def extract_all_signals_and_descriptors(self, audio_path):
        """
        I extract both:
          1. PyTorch 2D tensors for Method 7 (MultiSignalFusionNet)
          2. Per-method statistical/temporal descriptor vectors for Methods 1..6
          3. Waveform peaks and estimated BPM
        """
        y, full_duration = self.load_and_preprocess(audio_path, return_full_duration=True)

        # Method 1: Chroma CQT (I detect melodic and chord progression plagiarism)
        chroma = librosa.feature.chroma_cqt(y=y, sr=self.sr, n_chroma=12)

        # Method 2: Mel-Spectrogram (I capture 128 perceptual time-frequency energy bands)
        mel_spec = librosa.feature.melspectrogram(y=y, sr=self.sr, n_mels=self.n_mels)
        mel_spec_db = librosa.power_to_db(mel_spec, ref=np.max)

        # Method 3: MFCC (I capture singer timbre and synthesizer sample identity)
        mfcc = librosa.feature.mfcc(y=y, sr=self.sr, n_mfcc=self.n_mfcc)

        # Method 4: Tempogram (I isolate drum loop swing, BPM, and rhythmic syncopation)
        onset_env = librosa.onset.onset_strength(y=y, sr=self.sr)
        tempogram = librosa.feature.tempogram(onset_envelope=onset_env, sr=self.sr)
        tempo_arr = librosa.feature.tempo(onset_envelope=onset_env, sr=self.sr)
        detected_bpm = float(tempo_arr[0]) if len(tempo_arr) > 0 else 120.0

        # Method 5: Tonnetz (I map chords to 6-D tonal space invariant to pitch shift)
        tonnetz = librosa.feature.tonnetz(y=y, sr=self.sr)

        # Method 6: Spectral Contrast (I evaluate valley-to-peak dynamic brightness)
        contrast = librosa.feature.spectral_contrast(y=y, sr=self.sr)

        # Normalize matrices for per-method descriptor vectors
        mel_64 = mel_spec_db[::2, :]  # 64 perceptual bands
        mel_64_norm = (mel_64 - mel_64.mean()) / (mel_64.std() + 1e-6)
        mfcc_no_dc = mfcc[1:, :]  # Ignore DC energy offset c0
        tg_sub = tempogram[:160, :]
        tg_sub = tg_sub / (tg_sub.sum(axis=0, keepdims=True) + 1e-6)

        descriptors = {
            "m1_chroma": np.concatenate([
                chroma.mean(axis=1),
                chroma.std(axis=1),
                _pool_2d_segments(chroma, 8) * 0.25,
            ]).astype(np.float32),
            "m2_mel": np.concatenate([
                mel_64.mean(axis=1) / 25.0,
                _pool_2d_segments(mel_64_norm, 12) * 0.30,
            ]).astype(np.float32),
            "m3_mfcc": np.concatenate([
                mfcc_no_dc.mean(axis=1) / 25.0,
                mfcc_no_dc.std(axis=1) / 15.0,
            ]).astype(np.float32),
            "m4_tempo": (tg_sub.mean(axis=1) * 8.0).astype(np.float32),
            "m5_tonnetz": np.concatenate([
                tonnetz.mean(axis=1) * 4.0,
                tonnetz.std(axis=1) * 3.0,
                _pool_2d_segments(tonnetz, 8) * 1.0,
            ]).astype(np.float32),
            "m6_contrast": np.concatenate([
                contrast.mean(axis=1) / 15.0,
                contrast.std(axis=1) / 10.0,
            ]).astype(np.float32),
        }

        # I convert all extracted matrices into PyTorch float tensors: (1, Freq, Time)
        signals = {
            "chroma": torch.tensor(chroma, dtype=torch.float32).unsqueeze(0),
            "mel_spec": torch.tensor(mel_spec_db, dtype=torch.float32).unsqueeze(0),
            "mfcc": torch.tensor(mfcc, dtype=torch.float32).unsqueeze(0),
            "tempogram": torch.tensor(tempogram, dtype=torch.float32).unsqueeze(0),
            "tonnetz": torch.tensor(tonnetz, dtype=torch.float32).unsqueeze(0),
            "contrast": torch.tensor(contrast, dtype=torch.float32).unsqueeze(0),
        }

        return {
            "signals": signals,
            "descriptors": descriptors,
            "bpm": round(detected_bpm, 2),
            "duration_seconds": round(full_duration, 2),
            "waveform_peaks": self.extract_waveform_peaks(y, num_peaks=120),
        }

    def extract_all_signals(self, audio_path):
        """Backward-compatible wrapper returning only the 6 PyTorch tensors for training."""
        return self.extract_all_signals_and_descriptors(audio_path)["signals"]
