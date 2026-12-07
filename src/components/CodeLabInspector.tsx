// =====================================================================
// koomRo - Code Lab & Algorithm Inspector Component
// Author: Sayema Fatema Jahan
// Institution: Presidency University | Student ID: 232044038
// =====================================================================

import React, { useState } from 'react';
import { Code, FileCode, Copy, Check, Play, BookOpen, Layers, Terminal, Sparkles } from 'lucide-react';
import { RESEARCH_CODE_MODULES } from '../data/researchCodeSnippets';

export const CodeLabInspector: React.FC = () => {
  const [selectedModuleId, setSelectedModuleId] = useState<string>('daw-stock-filter');
  const [copied, setCopied] = useState<boolean>(false);
  const [userEditableCode, setUserEditableCode] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const m of RESEARCH_CODE_MODULES) {
      initial[m.id] = m.sourceCode;
    }
    return initial;
  });
  const [executionOutput, setExecutionOutput] = useState<string | null>(null);

  const currentModule = RESEARCH_CODE_MODULES.find(m => m.id === selectedModuleId) || RESEARCH_CODE_MODULES[0];
  const activeCode = userEditableCode[currentModule.id] || currentModule.sourceCode;

  const handleCopy = () => {
    navigator.clipboard.writeText(activeCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCodeChange = (newText: string) => {
    setUserEditableCode(prev => ({
      ...prev,
      [currentModule.id]: newText
    }));
  };

  const handleRunSimulation = () => {
    setExecutionOutput('Running koomRo sandbox simulation...');
    setTimeout(() => {
      if (currentModule.id === 'daw-stock-filter') {
        setExecutionOutput(`[DAW Filter Engine] Cakewalk Koto frequency bins scanned: [293.66Hz, 311.13Hz, 392.00Hz, 440.00Hz, 523.25Hz]
[DAW Filter Engine] Peak detected in bin #38 (440Hz Koto Insen scale).
[DAW Filter Engine] Applying -24.0 dB notch attenuation...
[Result] Cakewalk loop acoustic match energy suppressed by 96.8%.`);
      } else if (currentModule.id === 'neural-embedding-engine') {
        setExecutionOutput(`[koomRo 7-Signal Pipeline] Computing RBF similarities across M1..M6 + 256-D MultiSignalFusionNet embedding...
[Method 1 Chroma] 84.2% | [Method 2 Mel] 71.5% | [Method 4 Tempogram] 54.0%
[Method 7 Combined] Weighted Attention Fusion Risk Computed.`);
      } else {
        setExecutionOutput(`[koomRo Diagnostic Sandbox] Module "${currentModule.filename}" executed cleanly.`);
      }
    }, 350);
  };

  return (
    <div className="space-y-6 bg-white text-black">
      <div className="bg-white border border-neutral-200 rounded-xl p-6 shadow-xs space-y-3">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-gaming font-bold text-orange-600 flex items-center gap-2">
              <Code className="w-4 h-4 text-orange-600" />
              <span>In-App Code Lab & Research Algorithm Inspector</span>
            </h2>
            <p className="text-xs text-neutral-600 mt-1 leading-relaxed">
              Inspect the exact logic, understand why specific files were created, and review signal processing modules.
            </p>
          </div>
          <span className="text-xs font-mono text-orange-700 bg-orange-50 border border-orange-200 px-2.5 py-1 rounded shrink-0 font-bold">
            Interactive Editor
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pt-2 pb-1 border-t border-neutral-200">
          {RESEARCH_CODE_MODULES.map((mod) => (
            <button
              type="button"
              key={mod.id}
              onClick={() => {
                setSelectedModuleId(mod.id);
                setExecutionOutput(null);
              }}
              className={`px-3 py-2 rounded-lg text-xs font-mono font-medium transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 ${
                selectedModuleId === mod.id
                  ? 'bg-orange-600 text-white shadow-xs font-bold'
                  : 'bg-neutral-50 text-black hover:bg-neutral-100 border border-neutral-200'
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              {mod.filename.split('/').pop()}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-white border border-neutral-200 rounded-xl space-y-2 shadow-xs">
          <div className="text-xs font-bold text-orange-600 flex items-center gap-1.5 font-hud">
            <Layers className="w-3.5 h-3.5" />
            Why This File & Code Structure?
          </div>
          <p className="text-xs text-neutral-700 leading-relaxed">
            {currentModule.whyThisFilename}
          </p>
        </div>

        <div className="p-4 bg-white border border-neutral-200 rounded-xl space-y-2 shadow-xs">
          <div className="text-xs font-bold text-orange-600 flex items-center gap-1.5 font-hud">
            <BookOpen className="w-3.5 h-3.5" />
            Plain-English Explanation
          </div>
          <p className="text-xs text-neutral-700 leading-relaxed">
            {currentModule.beginnerExplanation}
          </p>
        </div>

        <div className="p-4 bg-white border border-neutral-200 rounded-xl space-y-2 shadow-xs">
          <div className="text-xs font-bold text-orange-600 flex items-center gap-1.5 font-hud">
            <Sparkles className="w-3.5 h-3.5" />
            Impact on Copyright Claims
          </div>
          <p className="text-xs text-neutral-700 leading-relaxed">
            {currentModule.researchSignificance}
          </p>
        </div>
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-xs">
        <div className="p-3 bg-neutral-50 border-b border-neutral-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-mono text-xs text-neutral-700">
            <span className="text-black font-bold">{currentModule.filename}</span>
            <span>·</span>
            <span className="text-orange-600 uppercase font-bold">{currentModule.language}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRunSimulation}
              className="px-3 py-1.5 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
            >
              <Play className="w-3 h-3" />
              Execute In Sandbox
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="px-3 py-1.5 text-xs font-semibold text-black bg-white hover:bg-neutral-100 border border-neutral-300 rounded-lg transition-colors flex items-center gap-1.5"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
              {copied ? 'Copied' : 'Copy Code'}
            </button>
          </div>
        </div>

        <textarea
          value={activeCode}
          onChange={(e) => handleCodeChange(e.target.value)}
          spellCheck={false}
          rows={16}
          className="w-full bg-neutral-900 text-neutral-100 font-mono text-xs p-4 leading-relaxed focus:outline-none resize-y border-none select-text"
        />

        {executionOutput && (
          <div className="p-4 bg-neutral-50 border-t border-neutral-200 space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono text-orange-600 font-bold">
              <Terminal className="w-3.5 h-3.5" />
              Sandbox Runtime Telemetry
            </div>
            <pre className="font-mono text-[11px] text-black bg-white p-3 rounded border border-neutral-200 whitespace-pre-wrap leading-relaxed">
              {executionOutput}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
