# =========================================================================================
# koomRo - Seven-Method AI Music Risk Detector
# Batch Test Queries Runner (Evaluate Modified Songs Against Reference Catalog)
# Author: Sayema Fatema Jahan
# Institution: Presidency University | Student ID: 232044038
#
# Why I built this:
# In my thesis experiments, I place 20 modified versions of a reference song
# (e.g. BPM changes, tempo shifts, waveform gain/noise/clipping edits) inside
# ai_engine/data/raw_audio/test_queries/ and run this script to measure how each
# of my 6 individual signal methods and my 7th combined method score every track.
# =========================================================================================

import os
import csv
import glob
from matcher import MusicCopyrightRiskDetector

QUERY_DIR = os.path.join(os.path.dirname(__file__), "data", "raw_audio", "test_queries")
CSV_OUT = os.path.join(os.path.dirname(__file__), "data", "precomputed", "test_queries_results.csv")


def run_batch_test_queries():
    extensions = ("*.mp3", "*.wav", "*.flac", "*.ogg", "*.m4a")
    query_files = []
    for ext in extensions:
        query_files.extend(glob.glob(os.path.join(QUERY_DIR, ext)))
    query_files = sorted(query_files)

    if not query_files:
        print("=" * 80)
        print("koomRo Batch Test Queries: NO AUDIO FILES FOUND IN test_queries!")
        print(f"Place your 20 modified test audio files inside:\n  {QUERY_DIR}")
        print("Then re-run: python batch_test_queries.py")
        print("=" * 80)
        return

    detector = MusicCopyrightRiskDetector()
    if not detector.catalog_metadata:
        print("ERROR: Reference catalog is empty! Run `python index_catalog.py` first.")
        return

    print("=" * 115)
    print(f"koomRo BATCH TEST QUERIES ({len(query_files)} files) vs {len(detector.catalog_metadata)} Indexed Reference Tracks")
    print("=" * 115)
    header = (
        f"{'Query File':<28} | {'BPM':>5} | {'M1':>5} | {'M2':>5} | {'M3':>5} | {'M4':>5} | {'M5':>5} | {'M6':>5} | "
        f"{'M7 Comb':>7} | {'YT %':>6} | {'DSP %':>6} | {'Top Match'}"
    )
    print(header)
    print("-" * 115)

    rows = []
    for qpath in query_files:
        res = detector.match_against_catalog(qpath)
        m = res["methods"]
        row = {
            "query_file": res["query_file"],
            "detected_bpm": res["detected_bpm"],
            "m1_chroma": m["method1"]["score"],
            "m2_mel": m["method2"]["score"],
            "m3_mfcc": m["method3"]["score"],
            "m4_tempogram": m["method4"]["score"],
            "m5_tonnetz": m["method5"]["score"],
            "m6_contrast": m["method6"]["score"],
            "m7_combined_risk": res["overall_copyright_risk"],
            "youtube_risk_pct": res["youtube_risk_percentage"],
            "dsp_risk_pct": res["dsp_risk_percentage"],
            "top_matched_catalog_track": res["top_matched_catalog_track"],
        }
        rows.append(row)

        fname = (res["query_file"][:25] + "...") if len(res["query_file"]) > 28 else res["query_file"]
        print(
            f"{fname:<28} | {res['detected_bpm']:>5.1f} | {row['m1_chroma']:>5.1f} | {row['m2_mel']:>5.1f} | "
            f"{row['m3_mfcc']:>5.1f} | {row['m4_tempogram']:>5.1f} | {row['m5_tonnetz']:>5.1f} | {row['m6_contrast']:>5.1f} | "
            f"{row['m7_combined_risk']:>6.1f}% | {row['youtube_risk_pct']:>5.1f}% | {row['dsp_risk_pct']:>5.1f}% | "
            f"{res['top_matched_catalog_track']}"
        )

    os.makedirs(os.path.dirname(CSV_OUT), exist_ok=True)
    with open(CSV_OUT, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)

    print("=" * 115)
    print(f"CSV Report saved to: {CSV_OUT}")
    print("=" * 115)


if __name__ == "__main__":
    run_batch_test_queries()
