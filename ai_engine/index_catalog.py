# =========================================================================================
# koomRo - Seven-Method AI Music Risk Detector
# Reference Catalog Indexer & 256-D Vector Embedding Generator
# Author: Sayema Fatema Jahan
# Institution: Presidency University | Student ID: 232044038
#
# Why I built this:
# In my thesis, I extract all 7 signals from copyrighted reference catalog audio files,
# compute their 256-D AI master embeddings AND their 6 per-method descriptor vectors,
# and persist them into embeddings.npy, method_features.npz, and catalog_metadata.json.
# =========================================================================================

import os
import json
import glob
import numpy as np
import torch
from signal_extractor import MultiSignalAudioExtractor
from model import MultiSignalFusionNet

AUDIO_DIR = os.path.join(os.path.dirname(__file__), "data", "raw_audio", "reference_tracks")
OUTPUT_DIR = os.path.join(os.path.dirname(__file__), "data", "precomputed")
DEFAULT_WEIGHTS = os.path.join(os.path.dirname(__file__), "checkpoints", "best_model.pt")


def index_all_reference_tracks(model_weights_path=None):
    """
    I scan my reference_tracks folder, extract all 6 acoustic signals + descriptors
    and compute Method 7 master embeddings, then persist them for fast retrieval.
    """
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    extensions = ("*.mp3", "*.wav", "*.flac", "*.ogg", "*.m4a")
    audio_files = []
    for ext in extensions:
        audio_files.extend(glob.glob(os.path.join(AUDIO_DIR, ext)))
    audio_files = sorted(audio_files)

    if not audio_files:
        print("=" * 70)
        print("koomRo Indexer: NO AUDIO FILES FOUND YET!")
        print(f"Drop your .mp3 or .wav reference songs into:\n  {AUDIO_DIR}")
        print("Then run this script again: python index_catalog.py")
        print("=" * 70)
        return

    print("=" * 70)
    print("koomRo - REFERENCE CATALOG INDEXER")
    print("Author: Sayema Fatema Jahan | Presidency University (ID: 232044038)")
    print(f"Found {len(audio_files)} audio file(s) to index.")
    print("=" * 70)

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    extractor = MultiSignalAudioExtractor()
    model = MultiSignalFusionNet().to(device)

    weights_path = model_weights_path or DEFAULT_WEIGHTS
    if os.path.exists(weights_path):
        model.load_state_dict(torch.load(weights_path, map_location=device))
        print(f"[koomRo Indexer] Loaded trained checkpoint: {weights_path}")
    else:
        print("[koomRo Indexer] Using base model architecture (no trained checkpoint found).")

    model.eval()

    embeddings_list = []
    desc_lists = {
        "m1_chroma": [],
        "m2_mel": [],
        "m3_mfcc": [],
        "m4_tempo": [],
        "m5_tonnetz": [],
        "m6_contrast": [],
    }
    bpm_list = []
    metadata_list = []

    for idx, filepath in enumerate(audio_files, 1):
        filename = os.path.basename(filepath)
        print(f"[{idx}/{len(audio_files)}] Processing: {filename}...")

        try:
            extracted = extractor.extract_all_signals_and_descriptors(filepath)
            signals = {k: v.unsqueeze(0).to(device) for k, v in extracted["signals"].items()}

            with torch.no_grad():
                out = model(signals)
                master_vec = out["master_embedding"].cpu().numpy().flatten()

            embeddings_list.append(master_vec)
            for mk, mv in extracted["descriptors"].items():
                desc_lists[mk].append(mv)
            bpm_list.append(extracted["bpm"])

            clean_title = os.path.splitext(filename)[0].replace("_", " ").title()

            metadata_list.append({
                "id": f"KOOMRO_REF_{idx:04d}",
                "filename": filename,
                "title": clean_title,
                "bpm": extracted["bpm"],
                "duration_seconds": extracted["duration_seconds"],
                "filepath": filepath,
            })
        except Exception as e:
            print(f"  Error processing {filename}: {e}")

    if embeddings_list:
        embeddings_matrix = np.array(embeddings_list, dtype=np.float32)
        emb_path = os.path.join(OUTPUT_DIR, "embeddings.npy")
        np.save(emb_path, embeddings_matrix)

        feat_path = os.path.join(OUTPUT_DIR, "method_features.npz")
        np.savez(
            feat_path,
            m1_chroma=np.array(desc_lists["m1_chroma"], dtype=np.float32),
            m2_mel=np.array(desc_lists["m2_mel"], dtype=np.float32),
            m3_mfcc=np.array(desc_lists["m3_mfcc"], dtype=np.float32),
            m4_tempo=np.array(desc_lists["m4_tempo"], dtype=np.float32),
            m5_tonnetz=np.array(desc_lists["m5_tonnetz"], dtype=np.float32),
            m6_contrast=np.array(desc_lists["m6_contrast"], dtype=np.float32),
            bpms=np.array(bpm_list, dtype=np.float32),
        )

        meta_path = os.path.join(OUTPUT_DIR, "catalog_metadata.json")
        with open(meta_path, "w", encoding="utf-8") as f:
            json.dump(metadata_list, f, indent=2)

        print("=" * 70)
        print(f"SUCCESS: Indexed {len(metadata_list)} track(s) across all 7 signals!")
        print(f"Master embeddings saved to: {emb_path} (Shape: {embeddings_matrix.shape})")
        print(f"Per-method features saved to: {feat_path}")
        print(f"Metadata saved to:            {meta_path}")
        print("=" * 70)


if __name__ == "__main__":
    index_all_reference_tracks()
