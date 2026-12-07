# =========================================================================================
# koomRo - Seven-Method AI Music Risk Detector
# Metric Learning Similarity Matcher & Platform Risk Evaluator
# Author: Sayema Fatema Jahan
# Institution: Presidency University | Student ID: 232044038
#
# Why I built this:
# In my thesis, I evaluate all 6 acoustic signals using calibrated Gaussian RBF
# distance similarity and fuse them with my Method 7 MultiSignalFusionNet 256-D
# neural embedding to produce calibrated 0% - 100% risk percentages for:
#   - Combined Music Risk Detection (Method 7)
#   - YouTube Content ID Copyright Risk Match (%)
#   - Music Distribution Platforms (DSP) Risk Match (%)
# =========================================================================================

import os
import json
import numpy as np
import torch
import torch.nn.functional as F
from signal_extractor import MultiSignalAudioExtractor
from model import MultiSignalFusionNet

DATA_DIR = os.path.join(os.path.dirname(__file__), "data", "precomputed")
DEFAULT_CHECKPOINT = os.path.join(os.path.dirname(__file__), "checkpoints", "best_model.pt")

# Calibrated Gaussian RBF kernel bandwidths (gamma) per acoustic signal domain
METHOD_GAMMAS = {
    "m1_chroma": 150.0,
    "m2_mel": 32.0,
    "m3_mfcc": 22.0,
    "m4_tempo": 380.0,
    "m5_tonnetz": 45.0,
    "m6_contrast": 48.0,
}
BPM_BETA = 14.0
NEURAL_ETA = 250.0


def _rbf_similarity(q_vec: np.ndarray, r_vec: np.ndarray, gamma: float) -> float:
    """Computes Gaussian RBF similarity S = 100 * exp(-gamma * mean((q - r)^2))."""
    d2 = float(np.mean((q_vec - r_vec) ** 2))
    return round(100.0 * float(np.exp(-gamma * d2)), 2)


def _tempogram_similarity(q_vec: np.ndarray, r_vec: np.ndarray, q_bpm: float, r_bpm: float) -> float:
    """Computes Tempogram + BPM shift similarity S_4 = 100 * exp(-gamma4*d2 - beta*(dBPM)^2)."""
    d2 = float(np.mean((q_vec - r_vec) ** 2))
    bpm_denom = max(1.0, max(q_bpm, r_bpm))
    bpm_diff = abs(q_bpm - r_bpm) / bpm_denom
    return round(100.0 * float(np.exp(-METHOD_GAMMAS["m4_tempo"] * d2 - BPM_BETA * (bpm_diff ** 2))), 2)


class MusicCopyrightRiskDetector:
    def __init__(self, model_weights_path=None):
        # I automatically select CUDA GPU if available; otherwise I gracefully fallback to CPU
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.extractor = MultiSignalAudioExtractor()
        self.model = MultiSignalFusionNet().to(self.device)

        weights_path = model_weights_path or DEFAULT_CHECKPOINT
        self.checkpoint_loaded = False
        if weights_path and os.path.exists(weights_path):
            self.model.load_state_dict(torch.load(weights_path, map_location=self.device))
            self.checkpoint_loaded = True
            print(f"[koomRo Detector] Loaded trained model weights: {weights_path}")

        self.model.eval()

        self.catalog_embeddings = None
        self.catalog_method_features = None
        self.catalog_metadata = []
        self._load_catalog()

    def _load_catalog(self):
        """I load precomputed Method 7 embeddings and Methods 1-6 descriptor matrices from disk."""
        emb_file = os.path.join(DATA_DIR, "embeddings.npy")
        feat_file = os.path.join(DATA_DIR, "method_features.npz")
        meta_file = os.path.join(DATA_DIR, "catalog_metadata.json")

        if os.path.exists(emb_file) and os.path.exists(meta_file):
            try:
                self.catalog_embeddings = torch.tensor(np.load(emb_file), dtype=torch.float32).to(self.device)
                with open(meta_file, "r", encoding="utf-8") as f:
                    self.catalog_metadata = json.load(f)
                if os.path.exists(feat_file):
                    npz_data = np.load(feat_file)
                    self.catalog_method_features = {key: npz_data[key] for key in npz_data.files}
                print(f"[koomRo Detector] Loaded {len(self.catalog_metadata)} catalog track(s).")
            except Exception as e:
                print(f"[koomRo Detector] Notice: Precomputed database not loaded: {e}")

    def get_track_features(self, audio_path):
        extracted = self.extractor.extract_all_signals_and_descriptors(audio_path)
        signals = {k: v.unsqueeze(0).to(self.device) for k, v in extracted["signals"].items()}
        with torch.no_grad():
            output = self.model(signals)
        output["descriptors"] = extracted["descriptors"]
        output["bpm"] = extracted["bpm"]
        output["duration_seconds"] = extracted["duration_seconds"]
        output["waveform_peaks"] = extracted["waveform_peaks"]
        return output

    def _score_pair(self, query_out, ref_descriptors, ref_bpm, ref_master_emb):
        """Computes all 6 individual signal scores + Method 7 fusion & platform percentages."""
        q_desc = query_out["descriptors"]
        q_bpm = query_out["bpm"]

        s1 = _rbf_similarity(q_desc["m1_chroma"], ref_descriptors["m1_chroma"], METHOD_GAMMAS["m1_chroma"])
        s2 = _rbf_similarity(q_desc["m2_mel"], ref_descriptors["m2_mel"], METHOD_GAMMAS["m2_mel"])
        s3 = _rbf_similarity(q_desc["m3_mfcc"], ref_descriptors["m3_mfcc"], METHOD_GAMMAS["m3_mfcc"])
        s4 = _tempogram_similarity(q_desc["m4_tempo"], ref_descriptors["m4_tempo"], q_bpm, ref_bpm)
        s5 = _rbf_similarity(q_desc["m5_tonnetz"], ref_descriptors["m5_tonnetz"], METHOD_GAMMAS["m5_tonnetz"])
        s6 = _rbf_similarity(q_desc["m6_contrast"], ref_descriptors["m6_contrast"], METHOD_GAMMAS["m6_contrast"])

        # Method 7 neural similarity using calibrated cosine distance on 256-D L2-normalized embeddings
        cos_sim = float(F.cosine_similarity(query_out["master_embedding"], ref_master_emb.unsqueeze(0)).item())
        neural_sim = round(100.0 * float(np.exp(-NEURAL_ETA * max(0.0, 1.0 - cos_sim))), 2)

        # Method 7 Weighted Multi-Signal Fusion Equations
        combined_risk = round(
            min(100.0, max(0.0, 0.25 * neural_sim + 0.20 * s1 + 0.15 * s2 + 0.12 * s3 + 0.10 * s4 + 0.10 * s5 + 0.08 * s6)),
            2,
        )

        # YouTube Content ID Risk emphasizes melody, spectrogram, timbre, and tonal harmony
        youtube_risk = round(
            min(100.0, max(0.0, 0.25 * neural_sim + 0.24 * s1 + 0.18 * s2 + 0.15 * s3 + 0.10 * s5 + 0.04 * s4 + 0.04 * s6)),
            2,
        )

        # DSP Platforms Risk emphasizes rhythm loops, master timbre, spectral contrast, and mel envelope
        dsp_risk = round(
            min(100.0, max(0.0, 0.22 * neural_sim + 0.20 * s4 + 0.18 * s3 + 0.16 * s6 + 0.12 * s2 + 0.07 * s1 + 0.05 * s5)),
            2,
        )

        return {
            "s1": s1,
            "s2": s2,
            "s3": s3,
            "s4": s4,
            "s5": s5,
            "s6": s6,
            "neural_sim": neural_sim,
            "raw_cosine": round(cos_sim, 4),
            "combined_risk": combined_risk,
            "youtube_risk": youtube_risk,
            "dsp_risk": dsp_risk,
        }

    def match_against_catalog(self, query_audio_path):
        """
        I extract all 6 acoustic signals + Method 7 neural embedding from the query audio
        and compute genuine per-method similarity scores against every catalog reference track.
        """
        if self.catalog_embeddings is None or self.catalog_method_features is None:
            self._load_catalog()

        query_out = self.get_track_features(query_audio_path)

        if (
            self.catalog_embeddings is not None
            and self.catalog_method_features is not None
            and len(self.catalog_metadata) > 0
        ):
            best_score = None
            best_idx = 0

            for idx in range(len(self.catalog_metadata)):
                ref_desc = {
                    k: self.catalog_method_features[k][idx]
                    for k in ("m1_chroma", "m2_mel", "m3_mfcc", "m4_tempo", "m5_tonnetz", "m6_contrast")
                }
                ref_bpm = float(self.catalog_method_features["bpms"][idx])
                score = self._score_pair(query_out, ref_desc, ref_bpm, self.catalog_embeddings[idx])

                if best_score is None or score["combined_risk"] > best_score["combined_risk"]:
                    best_score = score
                    best_idx = idx

            matched_track = self.catalog_metadata[best_idx]
            matched_title = matched_track.get("title", "Unknown Reference Track")
            matched_filename = matched_track.get("filename", "")
            matched_bpm = matched_track.get("bpm", 0.0)
        else:
            best_score = {
                "s1": 0.0, "s2": 0.0, "s3": 0.0, "s4": 0.0, "s5": 0.0, "s6": 0.0,
                "neural_sim": 0.0, "raw_cosine": 0.0,
                "combined_risk": 0.0, "youtube_risk": 0.0, "dsp_risk": 0.0,
            }
            matched_title = "Catalog Not Indexed (Run python index_catalog.py)"
            matched_filename = ""
            matched_bpm = 0.0

        yt_risk = best_score["youtube_risk"]
        dsp_risk = best_score["dsp_risk"]
        combined_risk = best_score["combined_risk"]

        return {
            "query_file": os.path.basename(query_audio_path),
            "top_matched_catalog_track": matched_title,
            "top_matched_filename": matched_filename,
            "matched_track_bpm": matched_bpm,
            "detected_bpm": query_out["bpm"],
            "duration_seconds": query_out["duration_seconds"],
            "waveform_peaks": query_out["waveform_peaks"],
            "overall_copyright_risk": combined_risk,
            "youtube_risk_percentage": yt_risk,
            "dsp_risk_percentage": dsp_risk,
            "youtube_content_id_flag": yt_risk >= 50.0,
            "distribution_strike_risk": "High" if dsp_risk >= 70.0 else ("Medium" if dsp_risk >= 40.0 else "Low"),
            "methods": {
                "method1": {"name": "Chroma CQT Harmonic Analyzer", "score": best_score["s1"]},
                "method2": {"name": "Log-Mel Spectrogram Neural Stream", "score": best_score["s2"]},
                "method3": {"name": "MFCC Timbral Stem Discriminator", "score": best_score["s3"]},
                "method4": {"name": "Tempogram & Metric Onset Analyzer", "score": best_score["s4"]},
                "method5": {"name": "Tonnetz Tonal Centroid Mapper", "score": best_score["s5"]},
                "method6": {"name": "Spectral Contrast & Texture Stream", "score": best_score["s6"]},
                "method7_unified": {
                    "name": "Multi-Signal Deep Attention Fusion",
                    "combined_risk": combined_risk,
                    "youtube_risk": yt_risk,
                    "dsp_risk": dsp_risk,
                    "neural_similarity": best_score["neural_sim"],
                    "raw_cosine_similarity": best_score["raw_cosine"],
                },
            },
            # Legacy field kept for compatibility
            "sub_signals": {
                "melody_risk": best_score["s1"],
                "spectrum_risk": best_score["s2"],
                "timbre_sample_risk": best_score["s3"],
                "rhythm_risk": best_score["s4"],
                "tonal_risk": best_score["s5"],
                "contrast_risk": best_score["s6"],
            },
        }

    def calculate_risk(self, query_audio_path, reference_audio_path):
        """I compare two specific audio tracks directly and calculate exact 7-method risk breakdown."""
        query_out = self.get_track_features(query_audio_path)
        ref_out = self.get_track_features(reference_audio_path)
        score = self._score_pair(query_out, ref_out["descriptors"], ref_out["bpm"], ref_out["master_embedding"].squeeze(0))

        return {
            "melody_risk": score["s1"],
            "spectrum_risk": score["s2"],
            "timbre_sample_risk": score["s3"],
            "rhythm_risk": score["s4"],
            "tonal_risk": score["s5"],
            "contrast_risk": score["s6"],
            "neural_similarity": score["neural_sim"],
            "overall_copyright_risk": score["combined_risk"],
            "youtube_risk_percentage": score["youtube_risk"],
            "dsp_risk_percentage": score["dsp_risk"],
            "youtube_content_id_flag": score["youtube_risk"] >= 50.0,
            "distribution_strike_risk": "High" if score["dsp_risk"] >= 70.0 else ("Medium" if score["dsp_risk"] >= 40.0 else "Low"),
        }


if __name__ == "__main__":
    detector = MusicCopyrightRiskDetector()
    print("koomRo Multi-Signal Risk Detector loaded successfully on:", detector.device)
