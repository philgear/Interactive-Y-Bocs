import React, { useState, useMemo } from "react";
import { SymptomItem, SymptomCategory, SymptomResponse } from "../types";
import { symptomCategories, symptomItems } from "../data";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search, 
  ChevronDown, 
  ChevronUp, 
  Check, 
  Info,
  Bookmark,
  Printer,
  ChevronRight
} from "lucide-react";

interface SymptomChecklistProps {
  answers: Record<number, SymptomResponse>;
  onChange: (id: number, type: "past" | "current", value: boolean) => void;
  upsettingObsessionId: number | null;
  upsettingCompulsionId: number | null;
  onSelectUpsetting: (type: "obsession" | "compulsion", id: number | null) => void;
  onNext: () => void;
  onBack?: () => void;
  calmMode?: boolean;
}

export default function SymptomChecklist({
  answers,
  onChange,
  upsettingObsessionId,
  upsettingCompulsionId,
  onSelectUpsetting,
  onNext,
  onBack,
  calmMode = false
}: SymptomChecklistProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | "obsessions" | "compulsions">("all");
  const [step, setStep] = useState<"checklist" | "upsetting">("checklist");

  const categories = useMemo(() => {
    if (activeTab === "all") return symptomCategories;
    if (activeTab === "obsessions") return symptomCategories.filter(c => c.isObsession);
    return symptomCategories.filter(c => !c.isObsession);
  }, [activeTab]);

  const filteredItemsMap = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    const map: Record<string, SymptomItem[]> = {};
    
    symptomItems.forEach(item => {
      const matchText = item.text.toLowerCase().includes(term) || item.examples.toLowerCase().includes(term);
      const matchTab = activeTab === "all" || 
                       (activeTab === "obsessions" && item.isObsession) || 
                       (activeTab === "compulsions" && !item.isObsession);
      
      if (matchText && matchTab) {
        if (!map[item.category]) {
          map[item.category] = [];
        }
        map[item.category].push(item);
      }
    });
    
    return map;
  }, [searchTerm, activeTab]);

  // Statistics
  const stats = useMemo(() => {
    let obsPast = 0, obsCurr = 0;
    let compPast = 0, compCurr = 0;

    symptomItems.forEach(item => {
      const ans = answers[item.id] || { past: false, current: false };
      if (item.isObsession) {
        if (ans.past) obsPast++;
        if (ans.current) obsCurr++;
      } else {
        if (ans.past) compPast++;
        if (ans.current) compCurr++;
      }
    });

    return { obsPast, obsCurr, compPast, compCurr };
  }, [answers]);

  // Current selected active items for the "Most Upsetting" screen
  const currentlyExperiencedObsessions = useMemo(() => {
    return symptomItems.filter(item => item.isObsession && (answers[item.id]?.current));
  }, [answers]);

  const currentlyExperiencedCompulsions = useMemo(() => {
    return symptomItems.filter(item => !item.isObsession && (answers[item.id]?.current));
  }, [answers]);

  const handleStepChangeToUpsetting = () => {
    setStep("upsetting");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className={`space-y-8 font-sans ${calmMode ? "text-stone-800 dark:text-stone-200" : "text-black dark:text-white"}`}>
      {step === "checklist" ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="space-y-6"
        >
          {/* Document Instructions & Intro */}
          <div className={`p-6 space-y-4 transition-colors ${
            calmMode
              ? "bg-white dark:bg-stone-900/20 border border-stone-200 dark:border-stone-800 rounded-xl"
              : "border-2 border-black dark:border-white bg-white dark:bg-zinc-900"
          }`}>
            <div className={`flex items-center gap-2 pb-2 transition-colors ${
              calmMode ? "border-b border-stone-150 dark:border-stone-800" : "border-b-2 border-black dark:border-white"
            }`}>
              <span className={`text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded transition-colors ${
                calmMode 
                  ? "bg-stone-100 text-stone-600 dark:bg-stone-900/60 dark:text-stone-400 border border-stone-200 dark:border-stone-800" 
                  : "bg-black text-white dark:bg-white dark:text-black font-black tracking-widest"
              }`}>
                INSTRUCTIONS
              </span>
              <h3 className={`text-xs uppercase tracking-wide font-bold ${calmMode ? "text-stone-850 dark:text-stone-100" : ""}`}>
                Yale-Brown Obsessive-Compulsive Scale (Y-BOCS) Symptom Checklist
              </h3>
            </div>
            <p className="text-xs md:text-sm leading-relaxed text-stone-500 dark:text-stone-400">
              Recent research has shown that obsessions and compulsions occur quite commonly among normal people. While completing the inventories below, please keep in mind the definitions of obsessions and compulsions.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-2">
              <div className={`p-3 space-y-1 transition-colors ${
                calmMode ? "border border-stone-200 dark:border-stone-800 rounded-lg" : "border border-black dark:border-zinc-700"
              }`}>
                <span className={`font-bold uppercase tracking-wider block pb-1 ${
                  calmMode ? "border-b border-stone-100 dark:border-stone-800/60 text-stone-800 dark:text-stone-200 font-semibold text-[11px]" : "border-b border-black dark:border-zinc-700"
                }`}>Obsessions</span>
                <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-normal">Unwelcomed and distressing ideas, thoughts, or impulses that repeatedly enter your mind. They may seem to occur against your will, and you recognize them as senseless.</p>
              </div>
              <div className={`p-3 space-y-1 transition-colors ${
                calmMode ? "border border-stone-200 dark:border-stone-800 rounded-lg" : "border border-black dark:border-zinc-700"
              }`}>
                <span className={`font-bold uppercase tracking-wider block pb-1 ${
                  calmMode ? "border-b border-stone-100 dark:border-stone-800/60 text-stone-800 dark:text-stone-200 font-semibold text-[11px]" : "border-b border-black dark:border-zinc-700"
                }`}>Compulsions</span>
                <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-normal">Behaviors or acts that you feel driven to perform although you may recognize them as senseless or excessive, usually performed in response to an obsession.</p>
              </div>
            </div>

            <div className={`pt-3 text-[10px] font-mono flex flex-wrap gap-x-6 gap-y-1 transition-colors ${
              calmMode ? "border-t border-stone-100 dark:border-stone-800 text-stone-600 dark:text-stone-400" : "border-t border-black dark:border-zinc-700 text-zinc-600 dark:text-zinc-400"
            }`}>
              <div>OBSESSIONS CHECKED: <strong className={calmMode ? "text-stone-700 dark:text-stone-300 font-semibold" : "text-black dark:text-white"}>{stats.obsPast} Past</strong> | <strong className={calmMode ? "text-stone-700 dark:text-stone-300 font-semibold" : "text-black dark:text-white"}>{stats.obsCurr} Current</strong></div>
              <div>COMPULSIONS CHECKED: <strong className={calmMode ? "text-stone-700 dark:text-stone-300 font-semibold" : "text-black dark:text-white"}>{stats.compPast} Past</strong> | <strong className={calmMode ? "text-stone-700 dark:text-stone-300 font-semibold" : "text-black dark:text-white"}>{stats.compCurr} Current</strong></div>
            </div>
          </div>

          {/* Clean Monochrome Filters */}
          <div className={`flex flex-col sm:flex-row gap-4 items-center justify-between pb-4 transition-colors ${
            calmMode ? "border-b border-stone-200 dark:border-stone-800" : "border-b border-black dark:border-white"
          }`}>
            <div className={`flex rounded p-1 border w-full sm:w-auto transition-colors ${
              calmMode 
                ? "bg-stone-100/50 border-stone-200 dark:bg-stone-900/40 dark:border-stone-800 rounded-lg" 
                : "bg-zinc-100 dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700"
            }`}>
              <button
                type="button"
                id="tab-all-symptoms"
                onClick={() => setActiveTab("all")}
                className={`flex-1 sm:flex-none px-4 py-1 text-xs font-bold uppercase transition-all ${
                  calmMode
                    ? activeTab === "all"
                      ? "bg-stone-850 text-white dark:bg-stone-100 dark:text-stone-950 rounded-md shadow-sm"
                      : "text-stone-500 hover:text-stone-850 dark:text-stone-400 dark:hover:text-stone-250"
                    : activeTab === "all"
                      ? "bg-black text-white dark:bg-white dark:text-black shadow-sm"
                      : "text-zinc-700 dark:text-zinc-300 hover:text-black dark:hover:text-white"
                }`}
              >
                All Symptoms
              </button>
              <button
                type="button"
                id="tab-obsessions"
                onClick={() => setActiveTab("obsessions")}
                className={`flex-1 sm:flex-none px-4 py-1 text-xs font-bold uppercase transition-all ${
                  calmMode
                    ? activeTab === "obsessions"
                      ? "bg-stone-850 text-white dark:bg-stone-100 dark:text-stone-950 rounded-md shadow-sm"
                      : "text-stone-500 hover:text-stone-850 dark:text-stone-400 dark:hover:text-stone-250"
                    : activeTab === "obsessions"
                      ? "bg-black text-white dark:bg-white dark:text-black shadow-sm"
                      : "text-zinc-700 dark:text-zinc-300 hover:text-black dark:hover:text-white"
                }`}
              >
                Obsessions
              </button>
              <button
                type="button"
                id="tab-compulsions"
                onClick={() => setActiveTab("compulsions")}
                className={`flex-1 sm:flex-none px-4 py-1 text-xs font-bold uppercase transition-all ${
                  calmMode
                    ? activeTab === "compulsions"
                      ? "bg-stone-850 text-white dark:bg-stone-100 dark:text-stone-950 rounded-md shadow-sm"
                      : "text-stone-500 hover:text-stone-850 dark:text-stone-400 dark:hover:text-stone-250"
                    : activeTab === "compulsions"
                      ? "bg-black text-white dark:bg-white dark:text-black shadow-sm"
                      : "text-zinc-700 dark:text-zinc-300 hover:text-black dark:hover:text-white"
                }`}
              >
                Compulsions
              </button>
            </div>

            {/* Clean Monochrome Search */}
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
              <input
                type="text"
                placeholder="Search symptoms..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full pl-9 pr-4 py-2 text-xs focus:outline-none transition-colors ${
                  calmMode
                    ? "bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 focus:border-stone-400 dark:focus:border-stone-600 rounded-lg text-stone-800 dark:text-stone-100 placeholder-stone-400 font-mono"
                    : "bg-white dark:bg-zinc-900 border border-black dark:border-zinc-700 focus:ring-1 focus:ring-black dark:focus:ring-white text-black dark:text-white placeholder-zinc-400"
                }`}
              />
            </div>
          </div>

          {/* Table Sections (exactly like clinical sheets) */}
          <div className="space-y-8">
            {categories.map((category) => {
              const items = filteredItemsMap[category.id] || [];
              if (items.length === 0) return null;

              return (
                <div 
                  key={category.id} 
                  id={`cat-table-${category.id}`}
                  className={`overflow-hidden transition-colors ${
                    calmMode
                      ? "border border-stone-200 dark:border-stone-800 rounded-xl bg-white dark:bg-[#181817]/40"
                      : "border-2 border-black dark:border-white shadow-sm"
                  }`}
                >
                  {/* Banner header like PDF */}
                  <div className={`py-2.5 px-4 flex items-center justify-between transition-colors ${
                    calmMode
                      ? "bg-stone-100/85 dark:bg-stone-900/60 text-stone-800 dark:text-stone-200 border-b border-stone-200 dark:border-stone-800"
                      : "bg-black text-white dark:bg-white dark:text-black"
                  }`}>
                    <h4 className={`text-xs md:text-sm font-bold uppercase tracking-wider ${calmMode ? "text-stone-900 dark:text-stone-100" : "font-black"}`}>
                      {category.name}
                    </h4>
                    <span className="text-[10px] font-mono tracking-wider opacity-80 uppercase">
                      {category.isObsession ? "Obsession Dimension" : "Compulsion Dimension"}
                    </span>
                  </div>

                  {/* Header Row */}
                  <div className={`grid grid-cols-12 text-[10px] font-bold uppercase tracking-wider text-center py-2 transition-colors ${
                    calmMode
                      ? "bg-stone-50/50 dark:bg-[#141413]/50 border-b border-stone-200 dark:border-stone-800 text-stone-500"
                      : "bg-zinc-100 dark:bg-zinc-800 border-b border-black dark:border-zinc-700 text-black dark:text-white font-black"
                  }`}>
                    <div className={`col-span-1 border-r ${calmMode ? "border-stone-200 dark:border-stone-800/80" : "border-black dark:border-zinc-700"}`}>#</div>
                    <div className={`col-span-1.5 sm:col-span-1 border-r ${calmMode ? "border-stone-200 dark:border-stone-800/80" : "border-black dark:border-zinc-700"}`}>Past</div>
                    <div className={`col-span-1.5 sm:col-span-1 border-r ${calmMode ? "border-stone-200 dark:border-stone-800/80" : "border-black dark:border-zinc-700"}`}>Current</div>
                    <div className="col-span-8 sm:col-span-9 text-left pl-4 font-mono">Symptom Statement & Examples</div>
                  </div>

                  {/* Body rows */}
                  <div className={`divide-y transition-colors ${calmMode ? "divide-stone-200 dark:divide-stone-800" : "divide-zinc-300 dark:divide-zinc-700"}`}>
                    {items.map((item) => {
                      const pastChecked = !!answers[item.id]?.past;
                      const currentChecked = !!answers[item.id]?.current;

                      return (
                        <div 
                          key={item.id}
                          id={`row-symptom-${item.id}`}
                          className={`grid grid-cols-12 text-xs transition-colors items-stretch ${
                            currentChecked 
                              ? calmMode ? "bg-stone-50/40 dark:bg-stone-900/10" : "bg-zinc-50 dark:bg-zinc-900/40" 
                              : "hover:bg-stone-50/10 dark:hover:bg-stone-900/5"
                          }`}
                        >
                          {/* Number */}
                          <div className={`col-span-1 border-r flex items-center justify-center font-mono text-[11px] text-stone-400 dark:text-stone-600 py-3 ${
                            calmMode ? "border-stone-200 dark:border-stone-800/80" : "border-zinc-300 dark:border-zinc-700"
                          }`}>
                            {item.id}
                          </div>

                          {/* Past Box */}
                          <div className={`col-span-1.5 sm:col-span-1 border-r flex items-center justify-center py-3 ${
                            calmMode ? "border-stone-200 dark:border-stone-800/80" : "border-zinc-300 dark:border-zinc-700"
                          }`}>
                            <button
                              type="button"
                              id={`check-past-${item.id}`}
                              onClick={() => onChange(item.id, "past", !pastChecked)}
                              className={`w-4.5 h-4.5 flex items-center justify-center focus:outline-none transition-all ${
                                calmMode
                                  ? `border rounded ${
                                      pastChecked 
                                        ? "bg-stone-800 text-white border-stone-800 dark:bg-stone-250 dark:text-stone-900 dark:border-stone-250" 
                                        : "border-stone-300 hover:border-stone-450 dark:border-stone-700 dark:hover:border-stone-500"
                                    }`
                                  : "border border-black dark:border-white hover:bg-zinc-100 dark:hover:bg-zinc-800 focus:ring-1 focus:ring-black"
                              }`}
                              aria-label={`Past experience checkbox for symptom #${item.id}`}
                            >
                              {pastChecked && <Check className="w-3 h-3 stroke-[3px]" />}
                            </button>
                          </div>

                          {/* Current Box */}
                          <div className={`col-span-1.5 sm:col-span-1 border-r flex items-center justify-center py-3 ${
                            calmMode ? "border-stone-200 dark:border-stone-800/80" : "border-zinc-300 dark:border-zinc-700"
                          }`}>
                            <button
                              type="button"
                              id={`check-current-${item.id}`}
                              onClick={() => onChange(item.id, "current", !currentChecked)}
                              className={`w-4.5 h-4.5 flex items-center justify-center focus:outline-none transition-all ${
                                calmMode
                                  ? `border rounded ${
                                      currentChecked 
                                        ? "bg-stone-800 text-white border-stone-800 dark:bg-stone-250 dark:text-stone-900 dark:border-stone-250" 
                                        : "border-stone-300 hover:border-stone-450 dark:border-stone-700 dark:hover:border-stone-500"
                                    }`
                                  : "border border-black dark:border-white hover:bg-zinc-100 dark:hover:bg-zinc-800 focus:ring-1 focus:ring-black"
                              }`}
                              aria-label={`Current experience checkbox for symptom #${item.id}`}
                            >
                              {currentChecked && <Check className="w-3 h-3 stroke-[3px]" />}
                            </button>
                          </div>

                          {/* Description & Examples */}
                          <div className="col-span-8 sm:col-span-9 p-3 flex flex-col justify-center space-y-1">
                            <h5 className={`font-bold leading-snug transition-colors ${
                              calmMode ? "text-stone-800 dark:text-stone-150 font-semibold text-xs" : "text-black dark:text-zinc-100 text-xs"
                            }`}>
                              {item.text}
                            </h5>
                            <p className="text-[11px] text-stone-600 dark:text-stone-400 leading-normal font-mono italic">
                              {item.examples}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Plain monochrome footer actions */}
          <div className="flex justify-end pt-6 border-t border-black dark:border-zinc-700">
            <button
              type="button"
              id="btn-checklist-next"
              onClick={handleStepChangeToUpsetting}
              className="px-6 py-3 bg-black dark:bg-white text-white dark:text-black font-black uppercase text-xs tracking-widest hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all flex items-center gap-2 border border-black dark:border-white"
            >
              Confirm Symptoms & Proceed
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      ) : (
        /* Pin Upsetting Items Step */
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="space-y-6"
        >
          <div className={`p-6 space-y-3 transition-colors ${
            calmMode
              ? "bg-white dark:bg-stone-900/20 border border-stone-200 dark:border-stone-800 rounded-xl"
              : "border-2 border-black dark:border-white bg-white dark:bg-zinc-900"
          }`}>
            <div className={`flex items-center gap-2 pb-2 transition-colors ${
              calmMode ? "border-b border-stone-150 dark:border-stone-800" : "border-b-2 border-black dark:border-white"
            }`}>
              <Bookmark className={`w-5 h-5 ${calmMode ? "text-stone-600 dark:text-stone-400" : "text-black dark:text-white"}`} />
              <h3 className={`text-base font-bold uppercase tracking-tight ${calmMode ? "text-stone-800 dark:text-stone-100" : ""}`}>
                Step 2: Identify the Most Upsetting Symptoms
              </h3>
            </div>
            <p className={`text-xs md:text-sm leading-relaxed ${calmMode ? "text-stone-500 dark:text-stone-400" : "text-zinc-700 dark:text-zinc-300"}`}>
              Please identify which currently experienced obsession and compulsion is the most distressing. These will become the focal targets for your severity scores.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Obsession Choice Column */}
            <div className={`p-5 space-y-4 transition-colors ${
              calmMode
                ? "bg-white dark:bg-stone-900/10 border border-stone-200 dark:border-stone-800 rounded-xl"
                : "border-2 border-black dark:border-white bg-white dark:bg-zinc-900"
            }`}>
              <h4 className={`text-xs font-bold tracking-wider uppercase py-1.5 px-3 transition-colors ${
                calmMode
                  ? "bg-stone-50 dark:bg-stone-950/60 text-stone-700 dark:text-stone-300 border-b border-stone-200 dark:border-stone-800 rounded-t-lg"
                  : "bg-zinc-100 dark:bg-zinc-800 py-1.5 px-3 border-b border-black dark:border-zinc-700 font-black tracking-widest"
              }`}>
                Primary Obsession distress
              </h4>

              {currentlyExperiencedObsessions.length === 0 ? (
                <div className={`p-4 border border-dashed text-center text-xs transition-colors ${
                  calmMode ? "border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400 rounded-lg bg-stone-50/20" : "border-zinc-300 dark:border-zinc-700 text-zinc-500"
                }`}>
                  No current obsessions checked in checklist. Select any below to evaluate:
                </div>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  {currentlyExperiencedObsessions.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => onSelectUpsetting("obsession", item.id === upsettingObsessionId ? null : item.id)}
                      className={`w-full text-left p-3 border text-xs transition-all flex items-start gap-3 ${
                        item.id === upsettingObsessionId
                          ? calmMode
                            ? "border-stone-800 dark:border-stone-200 bg-stone-805 text-white dark:bg-stone-100 dark:text-stone-950 rounded-lg font-bold"
                            : "border-black dark:border-white bg-black dark:bg-white text-white dark:text-black font-bold"
                          : calmMode
                            ? "border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950/40 text-stone-700 dark:text-stone-300 hover:bg-stone-50/80 dark:hover:bg-stone-900 rounded-lg"
                            : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-zinc-800 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900"
                      }`}
                    >
                      <span className="font-mono text-[10px] opacity-75">#{item.id}</span>
                      <div className="space-y-1">
                        <span className="block font-bold">{item.text}</span>
                        <span className={`block text-[10px] italic leading-tight ${item.id === upsettingObsessionId ? "text-stone-300 dark:text-stone-600" : "text-stone-600 dark:text-stone-400"}`}>{item.examples}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              <div className="pt-2">
                <label className="text-[10px] font-bold text-stone-600 dark:text-stone-400 block mb-1 uppercase tracking-wider">Select manually from all:</label>
                <select
                  value={upsettingObsessionId || ""}
                  onChange={(e) => onSelectUpsetting("obsession", e.target.value ? parseInt(e.target.value) : null)}
                  className={`w-full text-xs p-2 focus:outline-none transition-colors ${
                    calmMode
                      ? "bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-lg text-stone-700 dark:text-stone-300 focus:border-stone-400"
                      : "bg-white dark:bg-zinc-950 border border-black dark:border-zinc-700 text-black dark:text-white"
                  }`}
                >
                  <option value="">-- Choose target obsession --</option>
                  {symptomItems.filter(i => i.isObsession).map(i => (
                    <option key={i.id} value={i.id}>#{i.id}: {i.text.slice(0, 50)}...</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Compulsion Choice Column */}
            <div className={`p-5 space-y-4 transition-colors ${
              calmMode
                ? "bg-white dark:bg-stone-900/10 border border-stone-200 dark:border-stone-800 rounded-xl"
                : "border-2 border-black dark:border-white bg-white dark:bg-zinc-900"
            }`}>
              <h4 className={`text-xs font-bold tracking-wider uppercase py-1.5 px-3 transition-colors ${
                calmMode
                  ? "bg-stone-50 dark:bg-stone-950/60 text-stone-700 dark:text-stone-300 border-b border-stone-200 dark:border-stone-800 rounded-t-lg"
                  : "bg-zinc-100 dark:bg-zinc-800 py-1.5 px-3 border-b border-black dark:border-zinc-700 font-black tracking-widest"
              }`}>
                Primary compulsion distress
              </h4>

              {currentlyExperiencedCompulsions.length === 0 ? (
                <div className={`p-4 border border-dashed text-center text-xs transition-colors ${
                  calmMode ? "border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400" : "border-zinc-300 dark:border-zinc-700 text-zinc-500"
                }`}>
                  No current compulsions checked in checklist. Select any below to evaluate:
                </div>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  {currentlyExperiencedCompulsions.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => onSelectUpsetting("compulsion", item.id === upsettingCompulsionId ? null : item.id)}
                      className={`w-full text-left p-3 border text-xs transition-all flex items-start gap-3 ${
                        item.id === upsettingCompulsionId
                          ? calmMode
                            ? "border-stone-800 dark:border-stone-200 bg-stone-805 text-white dark:bg-stone-100 dark:text-stone-950 rounded-lg font-bold"
                            : "border-black dark:border-white bg-black dark:bg-white text-white dark:text-black font-bold"
                          : calmMode
                            ? "border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950/40 text-stone-700 dark:text-stone-300 hover:bg-stone-50/80 dark:hover:bg-stone-900 rounded-lg"
                            : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-zinc-800 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900"
                      }`}
                    >
                      <span className="font-mono text-[10px] opacity-75">#{item.id}</span>
                      <div className="space-y-1">
                        <span className="block font-bold">{item.text}</span>
                        <span className={`block text-[10px] italic leading-tight ${item.id === upsettingCompulsionId ? "text-stone-300 dark:text-stone-600" : "text-stone-600 dark:text-stone-400"}`}>{item.examples}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              <div className="pt-2">
                <label className="text-[10px] font-bold text-stone-600 dark:text-stone-400 block mb-1 uppercase tracking-wider">Select manually from all:</label>
                <select
                  value={upsettingCompulsionId || ""}
                  onChange={(e) => onSelectUpsetting("compulsion", e.target.value ? parseInt(e.target.value) : null)}
                  className={`w-full text-xs p-2 focus:outline-none transition-colors ${
                    calmMode
                      ? "bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-lg text-stone-700 dark:text-stone-300 focus:border-stone-400"
                      : "bg-white dark:bg-zinc-950 border border-black dark:border-zinc-700 text-black dark:text-white"
                  }`}
                >
                  <option value="">-- Choose target compulsion --</option>
                  {symptomItems.filter(i => !i.isObsession).map(i => (
                    <option key={i.id} value={i.id}>#{i.id}: {i.text.slice(0, 50)}...</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Navigation Action Footer */}
          <div className={`flex justify-between items-center pt-6 transition-colors border-t ${
            calmMode ? "border-stone-200 dark:border-stone-800" : "border-black dark:border-zinc-700"
          }`}>
            <button
              type="button"
              onClick={() => setStep("checklist")}
              className={`px-4 py-2 text-xs font-bold uppercase transition-all ${
                calmMode
                  ? "border border-stone-250 dark:border-stone-800 text-stone-600 hover:text-stone-800 hover:bg-stone-50/50 dark:text-stone-400 dark:hover:text-stone-200 rounded-lg"
                  : "border border-black dark:border-white hover:bg-zinc-100 dark:hover:bg-zinc-800"
              }`}
            >
              Back to Checklist
            </button>
            <button
              type="button"
              id="btn-confirm-upsetting"
              onClick={onNext}
              className={`px-6 py-3 text-xs tracking-wider uppercase font-bold transition-all flex items-center gap-2 ${
                calmMode
                  ? "bg-stone-800 hover:bg-stone-900 text-white dark:bg-stone-100 dark:hover:bg-white dark:text-stone-950 rounded-lg border border-stone-300 dark:border-stone-700"
                  : "bg-black dark:bg-white text-white dark:text-black font-black hover:bg-zinc-800 dark:hover:bg-zinc-100 border border-black dark:border-white"
              }`}
            >
              Proceed to Part 2 Severity
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
