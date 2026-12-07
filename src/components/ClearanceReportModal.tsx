// =====================================================================
// koomRo - Clearance Report Modal Component
// Author: Sayema Fatema Jahan
// Institution: Presidency University | Student ID: 232044038
// =====================================================================

import React from 'react';
import { ShieldCheck, CheckCircle2, Download, Printer, X, Hash } from 'lucide-react';
import { RiskBreakdown } from '../types/music';

interface ClearanceReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  trackTitle: string;
  artist: string;
  bpm: number;
  key: string;
  risk: RiskBreakdown;
  filterEnabled: boolean;
}

export const ClearanceReportModal: React.FC<ClearanceReportModalProps> = ({
  isOpen,
  onClose,
  trackTitle,
  artist,
  bpm,
  key,
  risk,
}) => {
  if (!isOpen) return null;

  const issueDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const certificateId = `CLR-2026-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-neutral-200 rounded-2xl max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-xl my-8 text-black">
        <div className="flex items-start justify-between border-b border-neutral-200 pb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-gaming font-bold text-orange-600 tracking-tight">
                Pre-Distribution Clearance Certificate
              </h2>
              <div className="text-xs text-neutral-600 font-mono">
                koomRo Seven-Method AI Risk Detector · Certificate ID: {certificateId}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-neutral-500 hover:text-black p-1 rounded-lg hover:bg-neutral-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-5 text-xs text-neutral-800">
          <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono">
            <div>
              <span className="text-[10px] text-neutral-500 block uppercase">Track Title</span>
              <span className="text-xs font-bold text-black truncate block">{trackTitle}</span>
            </div>
            <div>
              <span className="text-[10px] text-neutral-500 block uppercase">Source / Artist</span>
              <span className="text-xs font-bold text-black truncate block">{artist}</span>
            </div>
            <div>
              <span className="text-[10px] text-neutral-500 block uppercase">Tempo & Key</span>
              <span className="text-xs font-bold text-orange-600 block">{bpm} BPM · {key}</span>
            </div>
            <div>
              <span className="text-[10px] text-neutral-500 block uppercase">Evaluation Date</span>
              <span className="text-xs font-bold text-neutral-800 block">{issueDate}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-white border border-neutral-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-orange-600">YouTube Content ID Risk</span>
                <span className="font-mono text-base font-extrabold text-black">
                  {risk.youtubeRiskPercentage}%
                </span>
              </div>
              <div className="text-[11px] text-neutral-600 font-mono">
                {risk.youtubeMonetizationStatus}
              </div>
              <p className="text-[11px] text-neutral-700 leading-relaxed pt-1">
                {risk.youtubeConsequence}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-white border border-neutral-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-orange-600">Music Distribution Platforms (DSP)</span>
                <span className="font-mono text-base font-extrabold text-black">
                  {risk.dspRiskPercentage}%
                </span>
              </div>
              <div className="text-[11px] text-neutral-600 font-mono">
                {risk.dspApprovalLikelihood}
              </div>
              <p className="text-[11px] text-neutral-700 leading-relaxed pt-1">
                {risk.dspConsequence}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-orange-50 border border-orange-200 space-y-2">
            <div className="flex items-center gap-2 text-orange-700 font-bold">
              <CheckCircle2 className="w-4 h-4 text-orange-600 shrink-0" />
              <span>Multi-Signal Neural Audio Attestation</span>
            </div>
            <p className="text-[11px] text-neutral-700 leading-relaxed">
              Evaluated across Chroma CQT, Log-Mel Spectrogram, MFCC, Tempogram, Tonnetz, Spectral Contrast, and Multi-Signal Deep Attention Fusion.
            </p>
          </div>

          <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200 space-y-2 font-mono text-[11px]">
            <div className="flex items-center justify-between text-xs text-orange-600 font-bold border-b border-neutral-200 pb-2">
              <span className="flex items-center gap-1.5">
                <Hash className="w-3.5 h-3.5" />
                Ephemeral Session Verification
              </span>
              <span className="text-emerald-700 text-[10px] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-300 font-bold">
                RAM-ONLY SESSION
              </span>
            </div>
            <p className="text-neutral-700 text-[11px]">
              Uploaded audio buffers are decoded transiently in memory and deleted immediately after analysis.
            </p>
          </div>
        </div>

        <div className="border-t border-neutral-200 pt-5 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-neutral-600 hover:text-black"
          >
            Close
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2 text-xs font-semibold text-black bg-neutral-100 hover:bg-neutral-200 border border-neutral-300 rounded-lg transition-colors flex items-center gap-2"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Certificate
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors flex items-center gap-2 shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
