import React, { useState } from "react";
import { Brain, RotateCcw, Gauge, BookOpen, Lightbulb, Sparkles, ChevronDown, ChevronUp } from "lucide-react";

interface ClinicalEducationHubProps {
  calmMode: boolean;
}

export function ClinicalEducationHub({ calmMode }: ClinicalEducationHubProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"cstc" | "erp" | "ybocs">("cstc");

  return (
    <div
      id="clinical-education-hub"
      className={`rounded-xl border transition-all duration-300 ${
        isOpen
          ? calmMode
            ? "bg-white dark:bg-stone-900/40 border-stone-300 dark:border-stone-700 p-6"
            : "bg-white dark:bg-slate-900 border-blue-200 dark:border-blue-900 shadow-md p-6"
          : calmMode
          ? "bg-stone-50 dark:bg-stone-900/10 border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700 p-4 cursor-pointer"
          : "bg-gradient-to-r from-blue-50/50 to-indigo-50/50 dark:from-slate-900/30 dark:to-slate-950/30 border-slate-150 dark:border-slate-850 hover:border-blue-300 dark:hover:border-blue-900 p-4 cursor-pointer"
      }`}
      onClick={() => {
        if (!isOpen) setIsOpen(true);
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className={`p-1.5 rounded-lg transition-colors ${
            calmMode
              ? "bg-stone-200/50 text-stone-700 dark:bg-stone-800 dark:text-stone-300"
              : "bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400"
          }`}>
            <Brain className="w-4 h-4 shrink-0" />
          </div>
          <div>
            <h3 className={`text-xs md:text-sm font-bold uppercase tracking-wider font-mono ${
              calmMode ? "text-stone-900 dark:text-stone-100" : "text-slate-900 dark:text-white"
            }`}>
              Clinical Education & Neurobiology Hub
            </h3>
            <p className="text-[10px] md:text-xs text-stone-500 dark:text-stone-400">
              Interactive deep-dive into the CSTC neurocircuitry, ERP mechanisms, and Y-BOCS metrics
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={(e) => {
            if (isOpen) {
              e.stopPropagation();
              setIsOpen(false);
            }
          }}
          className={`p-1 rounded transition-colors ${
            calmMode ? "hover:bg-stone-200/50 dark:hover:bg-stone-800/50 text-stone-400" : "hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400"
          }`}
        >
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {isOpen && (
        <div className="mt-5 space-y-5 animate-fadeIn">
          {/* Tabs header */}
          <div className="flex flex-wrap gap-1 border-b border-stone-200 dark:border-stone-800 pb-1">
            <button
              type="button"
              onClick={() => setActiveTab("cstc")}
              className={`px-3 py-1.5 rounded-t-lg text-xs font-mono font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 border-b-2 -mb-1 ${
                activeTab === "cstc"
                  ? calmMode
                    ? "border-stone-800 text-stone-900 dark:border-stone-100 dark:text-stone-100"
                    : "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                  : "border-transparent text-stone-400 hover:text-stone-600 dark:hover:text-stone-300"
              }`}
            >
              <Brain className="w-3.5 h-3.5" />
              CSTC Loop (Brain)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("erp")}
              className={`px-3 py-1.5 rounded-t-lg text-xs font-mono font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 border-b-2 -mb-1 ${
                activeTab === "erp"
                  ? calmMode
                    ? "border-stone-800 text-stone-900 dark:border-stone-100 dark:text-stone-100"
                    : "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                  : "border-transparent text-stone-400 hover:text-stone-600 dark:hover:text-stone-300"
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              ERP Mechanisms
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("ybocs")}
              className={`px-3 py-1.5 rounded-t-lg text-xs font-mono font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 border-b-2 -mb-1 ${
                activeTab === "ybocs"
                  ? calmMode
                    ? "border-stone-800 text-stone-900 dark:border-stone-100 dark:text-stone-100"
                    : "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                  : "border-transparent text-stone-400 hover:text-stone-600 dark:hover:text-stone-300"
              }`}
            >
              <Gauge className="w-3.5 h-3.5" />
              Y-BOCS Metric System
            </button>
          </div>

          {/* Tab content 1: CSTC Loop */}
          {activeTab === "cstc" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
              <div className="space-y-3">
                <h4 className={`text-xs md:text-sm font-bold uppercase tracking-wider font-mono flex items-center gap-1 ${
                  calmMode ? "text-stone-900 dark:text-stone-100" : "text-blue-600 dark:text-blue-400"
                }`}>
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                  The Cortico-Striatal-Thalamic-Cortical Circuit
                </h4>
                <p className={`text-xs leading-relaxed ${calmMode ? "text-stone-600 dark:text-stone-400" : "text-slate-600 dark:text-slate-300"}`}>
                  In healthy brains, the <strong>CSTC Loop</strong> acts as an information filter. Intrusive or "error-like" signals are generated in the <strong>Orbitofrontal Cortex (OFC)</strong>, routed through the <strong>Striatum</strong> (the filter gate), and regulated before reaching the <strong>Thalamus</strong>.
                </p>
                <p className={`text-xs leading-relaxed ${calmMode ? "text-stone-600 dark:text-stone-400" : "text-slate-600 dark:text-slate-300"}`}>
                  In OCD, the <strong>Striatum's gating function is hyperactive or impaired</strong>. This creates a "stuck gate" where threatening signals recirculate endlessly back to the OFC, creating the characteristic feeling of a recurring obsession that cannot be dismissed without completing a ritual (compulsion).
                </p>
              </div>

              {/* Dynamic SVG Visualizer of CSTC Loop */}
              <div className={`p-4 rounded-xl border flex flex-col items-center justify-center relative overflow-hidden h-52 ${
                calmMode
                  ? "bg-stone-50 dark:bg-stone-900/60 border-stone-200 dark:border-stone-800"
                  : "bg-slate-50 dark:bg-slate-900/60 border-slate-150 dark:border-slate-850"
              }`}>
                <div className="absolute top-2 left-3 flex items-center gap-1 text-[8px] font-mono uppercase tracking-wider text-stone-400">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                  Stuck Neurological Loop Simulation
                </div>
                
                {/* SVG Loop Diagram */}
                <svg viewBox="0 0 200 120" className="w-full max-w-[200px] h-32">
                  {/* Nodes */}
                  <g>
                    {/* OFC Node */}
                    <circle cx="100" cy="20" r="12" className={calmMode ? "fill-stone-250 stroke-stone-800 dark:fill-stone-800 dark:stroke-stone-300" : "fill-blue-50 stroke-blue-600 dark:fill-blue-950/40 dark:stroke-blue-400"} strokeWidth="1.5" />
                    <text x="100" y="23" textAnchor="middle" className="text-[7px] font-bold font-mono fill-current">OFC</text>

                    {/* Striatum Node */}
                    <circle cx="160" cy="70" r="12" className={calmMode ? "fill-stone-250 stroke-stone-800 dark:fill-stone-800 dark:stroke-stone-300" : "fill-emerald-50 stroke-emerald-600 dark:fill-emerald-950/40 dark:stroke-emerald-400"} strokeWidth="1.5" />
                    <text x="160" y="73" textAnchor="middle" className="text-[7px] font-bold font-mono fill-current">STR</text>

                    {/* Thalamus Node */}
                    <circle cx="40" cy="70" r="12" className={calmMode ? "fill-stone-250 stroke-stone-800 dark:fill-stone-800 dark:stroke-stone-300" : "fill-rose-50 stroke-rose-600 dark:fill-rose-950/40 dark:stroke-rose-400"} strokeWidth="1.5" />
                    <text x="40" y="73" textAnchor="middle" className="text-[7px] font-bold font-mono fill-current">THAL</text>
                  </g>

                  {/* Arcs/Paths connecting them */}
                  <path d="M 112 25 Q 145 35 155 58" fill="none" stroke={calmMode ? "#a8a29e" : "#3b82f6"} strokeWidth="1.5" markerEnd="url(#arrow)" strokeDasharray="3 2" className="animate-[dash_2s_linear_infinite]" />
                  <path d="M 148 70 Q 100 85 52 70" fill="none" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="3 2" className="animate-[dash_2s_linear_infinite]" />
                  <path d="M 45 58 Q 55 35 88 25" fill="none" stroke={calmMode ? "#a8a29e" : "#10b981"} strokeWidth="1.5" strokeDasharray="3 2" className="animate-[dash_2s_linear_infinite]" />

                  {/* Loop indicators inside the circuit */}
                  <circle cx="100" cy="55" r="4" className="fill-red-500 animate-ping" />
                  
                  {/* Annotations */}
                  <text x="100" y="105" textAnchor="middle" className="text-[6px] font-mono fill-red-500 dark:fill-red-400 font-bold uppercase tracking-tight">OFC generates error ➔ STR fails to gate ➔ THAL over-signals</text>
                </svg>
                
                <span className="text-[8px] font-mono text-stone-400 dark:text-stone-500 uppercase mt-2">
                  Click ground variables to visualize circuit metrics
                </span>
              </div>
            </div>
          )}

          {/* Tab content 2: ERP Mechanics */}
          {activeTab === "erp" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
              <div className="space-y-3">
                <h4 className={`text-xs md:text-sm font-bold uppercase tracking-wider font-mono flex items-center gap-1 ${
                  calmMode ? "text-stone-900 dark:text-stone-100" : "text-emerald-600 dark:text-emerald-400"
                }`}>
                  <RotateCcw className="w-3.5 h-3.5" />
                  ERP & Inhibitory Learning
                </h4>
                <p className={`text-xs leading-relaxed ${calmMode ? "text-stone-600 dark:text-stone-400" : "text-slate-600 dark:text-slate-300"}`}>
                  <strong>Exposure and Response Prevention (ERP)</strong> is the clinical gold standard behavioral therapy for OCD. It operates by breaking the pairing between the obsession and compulsion.
                </p>
                <p className={`text-xs leading-relaxed ${calmMode ? "text-stone-600 dark:text-stone-400" : "text-slate-600 dark:text-slate-300"}`}>
                  Modern neuroscience highlights <strong>Inhibitory Learning</strong> rather than simple habituation. By staying with the obsession (exposure) while refusing to perform the physical or mental ritual (response prevention), the brain designs a brand new safety pathway that actively inhibits the old CSTC threat signal.
                </p>
              </div>

              {/* Graphic comparing cycles */}
              <div className={`p-4 rounded-xl border space-y-3 ${
                calmMode
                  ? "bg-stone-50 dark:bg-stone-900/60 border-stone-200 dark:border-stone-800"
                  : "bg-slate-50 dark:bg-slate-900/60 border-slate-150 dark:border-slate-850"
              }`}>
                <div className="text-[9px] font-mono font-bold uppercase tracking-wider text-stone-500">The ERP Cycle vs. The OCD Loop</div>
                
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500 shrink-0" />
                    <div className="flex-1">
                      <div className="text-[10px] font-bold">Standard OCD Loop:</div>
                      <div className="text-[9px] text-stone-500 leading-snug">Obsession ➔ Anxiety ➔ Compulsion ➔ Temporary Relief ➔ Re-sensitized</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 border-t border-stone-200/50 dark:border-stone-800/50 pt-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                    <div className="flex-1">
                      <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">ERP Pathway:</div>
                      <div className="text-[9px] text-stone-500 leading-snug">Obsession ➔ Exposure ➔ Response Prevention ➔ Tolerated Anxiety ➔ Inhibitory Safety Learning</div>
                    </div>
                  </div>
                </div>

                <div className={`rounded p-2 text-[9px] leading-relaxed italic ${
                  calmMode ? "bg-stone-100 dark:bg-stone-900" : "bg-blue-50/50 dark:bg-blue-950/20 text-slate-600 dark:text-slate-400"
                }`}>
                  "Refusing the ritual allows the prefrontal cortex to learn that the distress will resolve on its own, decoupling the safety threat response."
                </div>
              </div>
            </div>
          )}

          {/* Tab content 3: Y-BOCS Metric System */}
          {activeTab === "ybocs" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
              <div className="space-y-3">
                <h4 className={`text-xs md:text-sm font-bold uppercase tracking-wider font-mono flex items-center gap-1 ${
                  calmMode ? "text-stone-900 dark:text-stone-100" : "text-blue-600 dark:text-blue-400"
                }`}>
                  <Gauge className="w-3.5 h-3.5" />
                  Deconstructing the Y-BOCS Metric Profile
                </h4>
                <p className={`text-xs leading-relaxed ${calmMode ? "text-stone-600 dark:text-stone-400" : "text-slate-600 dark:text-slate-300"}`}>
                  The Y-BOCS scores the clinical impairment by breaking it down into 5 independent vector dimensions. Each vector is scored from 0 (none) to 4 (extreme/constant) for both obsessions and compulsions:
                </p>
                <ul className="text-xs space-y-1 pl-4 list-decimal text-stone-500 dark:text-stone-400">
                  <li><strong>Time:</strong> How many hours a day are occupied by the thoughts or acts?</li>
                  <li><strong>Interference:</strong> How heavily does it disrupt social or vocational activities?</li>
                  <li><strong>Distress:</strong> How intense is the subjective anxiety caused?</li>
                  <li><strong>Resistance:</strong> How hard does the patient actively fight to block the cycle?</li>
                  <li><strong>Control:</strong> How successful is the patient in halting the thought or behavior?</li>
                </ul>
              </div>

              {/* Metric grid info */}
              <div className={`p-4 rounded-xl border grid grid-cols-2 gap-2.5 text-center ${
                calmMode
                  ? "bg-stone-50 dark:bg-stone-900/60 border-stone-200 dark:border-stone-800"
                  : "bg-slate-50 dark:bg-slate-900/60 border-slate-150 dark:border-slate-850"
              }`}>
                <div className="p-2 border border-dashed border-stone-200 dark:border-stone-800/80 rounded">
                  <div className="text-[10px] font-bold font-mono">0 – 15 Score</div>
                  <div className="text-[8px] text-stone-400 uppercase mt-0.5">Mild/Subclinical</div>
                  <div className="text-[8px] text-emerald-600 dark:text-emerald-400 mt-1 leading-tight font-medium">Excellent ERP candidate to lock safety behaviors.</div>
                </div>

                <div className="p-2 border border-dashed border-stone-200 dark:border-stone-800/80 rounded">
                  <div className="text-[10px] font-bold font-mono">16 – 23 Score</div>
                  <div className="text-[8px] text-stone-400 uppercase mt-0.5">Moderate severity</div>
                  <div className="text-[8px] text-blue-600 dark:text-blue-400 mt-1 leading-tight font-medium">Standard threshold indicating functional disruption.</div>
                </div>

                <div className="p-2 border border-dashed border-stone-200 dark:border-stone-800/80 rounded">
                  <div className="text-[10px] font-bold font-mono">24 – 31 Score</div>
                  <div className="text-[8px] text-stone-400 uppercase mt-0.5">Severe OCD profile</div>
                  <div className="text-[8px] text-amber-600 dark:text-amber-400 mt-1 leading-tight font-medium">Requires intense clinical containment and specialist therapist structure.</div>
                </div>

                <div className="p-2 border border-dashed border-stone-200 dark:border-stone-800/80 rounded">
                  <div className="text-[10px] font-bold font-mono">32 – 40 Score</div>
                  <div className="text-[8px] text-stone-400 uppercase mt-0.5">Extreme severity</div>
                  <div className="text-[8px] text-rose-600 dark:text-rose-400 mt-1 leading-tight font-medium">Significant functional impairment. Dual-protocol therapies.</div>
                </div>
              </div>
            </div>
          )}

          {/* Core Hub citation footer */}
          <div className="flex items-center gap-1.5 text-[9px] font-mono text-stone-400 border-t border-stone-200 dark:border-stone-800/80 pt-3">
            <Lightbulb className="w-3 h-3 text-amber-500" />
            <span>Interactive ground references adapted from medical literature & scientific protocols.</span>
          </div>
        </div>
      )}
    </div>
  );
}
