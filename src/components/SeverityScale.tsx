import React, { useState, useMemo } from "react";
import { SeverityQuestion, SymptomItem } from "../types";
import { severityQuestions } from "../data";
import { symptomItems } from "../data";
import { motion, AnimatePresence } from "motion/react";
import { 
  ChevronLeft, 
  ChevronRight, 
  HelpCircle
} from "lucide-react";

interface SeverityScaleProps {
  answers: Record<number, number>;
  onAnswerChange: (questionId: number, score: number) => void;
  upsettingObsessionId: number | null;
  upsettingCompulsionId: number | null;
  onNext: () => void;
  onBack: () => void;
  calmMode?: boolean;
}

export default function SeverityScale({
  answers,
  onAnswerChange,
  upsettingObsessionId,
  upsettingCompulsionId,
  onNext,
  onBack,
  calmMode = false
}: SeverityScaleProps) {
  const [currentIdx, setCurrentIdx] = useState(0);

  const currentQuestion = severityQuestions[currentIdx];

  const selectedObsessionText = useMemo(() => {
    if (!upsettingObsessionId) return null;
    return symptomItems.find(i => i.id === upsettingObsessionId);
  }, [upsettingObsessionId]);

  const selectedCompulsionText = useMemo(() => {
    if (!upsettingCompulsionId) return null;
    return symptomItems.find(i => i.id === upsettingCompulsionId);
  }, [upsettingCompulsionId]);

  const handleOptionSelect = (score: number) => {
    onAnswerChange(currentQuestion.id, score);
    setTimeout(() => {
      if (currentIdx < severityQuestions.length - 1) {
        setCurrentIdx(prev => prev + 1);
      }
    }, 250);
  };

  const handlePrev = () => {
    if (currentIdx > 0) {
      setCurrentIdx(prev => prev - 1);
    } else {
      onBack();
    }
  };

  const handleNextBtn = () => {
    if (currentIdx < severityQuestions.length - 1) {
      setCurrentIdx(prev => prev + 1);
    } else {
      const unanswered = severityQuestions.filter(q => answers[q.id] === undefined);
      if (unanswered.length > 0) {
        alert(`Please complete all severity ratings before continuing. Unanswered: ${unanswered.map(q => q.id).join(", ")}`);
        return;
      }
      onNext();
    }
  };

  const activeFocusText = useMemo(() => {
    if (currentQuestion.isObsessionRelated) {
      return selectedObsessionText ? (
        <div className={`p-4 transition-colors ${
          calmMode 
            ? "bg-stone-50/50 dark:bg-stone-900/40 border border-stone-200 dark:border-stone-800 rounded-lg text-xs" 
            : "bg-zinc-50 dark:bg-zinc-900 border border-black dark:border-zinc-700 text-xs"
        }`}>
          <span className={`font-mono block mb-1 text-[10px] uppercase tracking-wider ${
            calmMode ? "text-stone-600 dark:text-stone-400 font-bold" : "font-black text-black dark:text-white"
          }`}>
            Target Obsession Focus:
          </span>
          <span className={`block font-bold ${calmMode ? "text-stone-800 dark:text-stone-100 font-semibold text-xs" : "text-black dark:text-white"}`}>
            #{selectedObsessionText.id}: {selectedObsessionText.text}
          </span>
          <span className={`block mt-1 italic font-mono text-[11px] ${calmMode ? "text-stone-600 dark:text-stone-400" : "text-zinc-500 dark:text-zinc-400"}`}>
            "{selectedObsessionText.examples}"
          </span>
        </div>
      ) : (
        <div className={`p-4 text-xs italic font-mono transition-colors ${
          calmMode
            ? "bg-stone-50/20 dark:bg-stone-900/10 border border-stone-150 dark:border-stone-850 rounded-lg text-stone-600 dark:text-stone-400"
            : "bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-500"
        }`}>
          Rating based on general obsessive thoughts. (No specific obsession was pinned in Part 1)
        </div>
      );
    } else if (currentQuestion.id <= 10) {
      return selectedCompulsionText ? (
        <div className={`p-4 transition-colors ${
          calmMode 
            ? "bg-stone-50/50 dark:bg-stone-900/40 border border-stone-200 dark:border-stone-800 rounded-lg text-xs" 
            : "bg-zinc-50 dark:bg-zinc-900 border border-black dark:border-zinc-700 text-xs"
        }`}>
          <span className={`font-mono block mb-1 text-[10px] uppercase tracking-wider ${
            calmMode ? "text-stone-600 dark:text-stone-400 font-bold" : "font-black text-black dark:text-white"
          }`}>
            Target Compulsion Focus:
          </span>
          <span className={`block font-bold ${calmMode ? "text-stone-800 dark:text-stone-100 font-semibold text-xs" : "text-black dark:text-white"}`}>
            #{selectedCompulsionText.id}: {selectedCompulsionText.text}
          </span>
          <span className={`block mt-1 italic font-mono text-[11px] ${calmMode ? "text-stone-600 dark:text-stone-400" : "text-zinc-500 dark:text-zinc-400"}`}>
            "{selectedCompulsionText.examples}"
          </span>
        </div>
      ) : (
        <div className={`p-4 text-xs italic font-mono transition-colors ${
          calmMode
            ? "bg-stone-50/20 dark:bg-stone-900/10 border border-stone-150 dark:border-stone-850 rounded-lg text-stone-600 dark:text-stone-400"
            : "bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-500"
        }`}>
          Rating based on general compulsive rituals. (No specific compulsion was pinned in Part 1)
        </div>
      );
    }
    return null;
  }, [currentQuestion, selectedObsessionText, selectedCompulsionText, calmMode]);

  const obsessionSubtotal = useMemo(() => {
    let sum = 0;
    for (let i = 1; i <= 5; i++) {
      sum += answers[i] || 0;
    }
    return sum;
  }, [answers]);

  const compulsionSubtotal = useMemo(() => {
    let sum = 0;
    for (let i = 6; i <= 10; i++) {
      sum += answers[i] || 0;
    }
    return sum;
  }, [answers]);

  return (
    <div className={`max-w-3xl mx-auto space-y-6 transition-colors ${
      calmMode ? "text-stone-800 dark:text-stone-150" : "text-black dark:text-white"
    }`}>
      {/* Top Clinical Progress Widget */}
      <div className={`p-5 space-y-4 shadow-sm transition-all ${
        calmMode
          ? "border border-stone-200 dark:border-stone-800 rounded-xl bg-white dark:bg-[#181817]/40"
          : "border-2 border-black dark:border-white bg-white dark:bg-zinc-900"
      }`}>
        <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4 transition-colors ${
          calmMode ? "border-stone-150 dark:border-stone-800/80" : "border-zinc-300 dark:border-zinc-700"
        }`}>
          <div>
            <h4 className={`text-[10px] font-bold uppercase tracking-wider ${calmMode ? "text-stone-400 dark:text-stone-500" : "font-black tracking-widest text-zinc-500 dark:text-zinc-400"}`}>
              Part II: Severity Rating Scale
            </h4>
            <div className="flex items-baseline gap-2 mt-1">
              <span className={`text-xl font-bold uppercase tracking-tight ${calmMode ? "text-stone-900 dark:text-stone-100 font-semibold" : "font-black"}`}>
                Question {currentIdx + 1}
              </span>
              <span className="text-xs text-stone-400 dark:text-stone-500 font-mono">OF 11</span>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <span className={`text-[9px] font-mono uppercase block ${calmMode ? "text-stone-400 dark:text-stone-500 font-bold" : "font-black text-zinc-500"}`}>Live Total Score (Q1-10)</span>
            <span className={`font-mono text-lg ${calmMode ? "text-stone-800 dark:text-stone-200 font-bold" : "font-black"}`}>
              {obsessionSubtotal + compulsionSubtotal} <span className="text-stone-400 dark:text-stone-600 font-normal">/ 40</span>
            </span>
          </div>
        </div>

        {/* Crisp Monochrome Progress Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {severityQuestions.map((q, idx) => {
            const isAnswered = answers[q.id] !== undefined;
            const isActive = idx === currentIdx;
            return (
              <button
                type="button"
                key={q.id}
                onClick={() => setCurrentIdx(idx)}
                className={`w-7 h-7 flex items-center justify-center text-xs font-mono font-bold transition-all border ${
                  calmMode
                    ? isActive
                      ? "bg-stone-800 text-white dark:bg-stone-100 dark:text-stone-950 border-stone-800 dark:border-stone-100 rounded-md shadow-sm"
                      : isAnswered
                        ? "bg-stone-50 text-stone-700 border-stone-250 dark:bg-stone-900 dark:text-stone-200 dark:border-stone-800 rounded-md"
                        : "bg-white text-stone-400 border-stone-200 dark:bg-stone-950 dark:border-stone-850 hover:border-stone-450 rounded-md"
                    : isActive
                      ? "bg-black text-white dark:bg-white dark:text-black border-black dark:border-white"
                      : isAnswered
                        ? "bg-zinc-100 text-black border-zinc-400 dark:bg-zinc-800 dark:text-white dark:border-zinc-600"
                        : "bg-white text-zinc-400 border-zinc-200 dark:bg-zinc-950 dark:border-zinc-800 hover:border-black"
                }`}
                title={q.title}
              >
                {q.id}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Clinical Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className={`p-6 md:p-8 space-y-6 shadow-sm transition-all ${
            calmMode
              ? "border border-stone-200 dark:border-stone-800 rounded-xl bg-white dark:bg-[#181817]/40"
              : "border-2 border-black dark:border-white bg-white dark:bg-zinc-900 shadow-sm"
          }`}
        >
          <div className="space-y-3">
            <span className={`text-[10px] uppercase tracking-wider px-2.5 py-0.5 transition-colors ${
              calmMode
                ? "bg-stone-100 dark:bg-stone-900 text-stone-600 dark:text-stone-300 rounded font-semibold"
                : "bg-black text-white dark:bg-white dark:text-black font-black"
            }`}>
              {currentQuestion.id <= 5 
                ? "OBSESSION ASSESSMENT" 
                : currentQuestion.id <= 10 
                  ? "COMPULSION ASSESSMENT" 
                  : "PATIENT INSIGHT CHECK"}
            </span>

            <h3 className={`text-lg md:text-xl font-bold uppercase tracking-tight leading-tight transition-colors ${
              calmMode ? "text-stone-800 dark:text-stone-100 font-semibold" : "text-black dark:text-white"
            }`}>
              {currentQuestion.title}
            </h3>

            <p className={`text-xs md:text-sm leading-relaxed transition-colors ${
              calmMode ? "text-stone-500 dark:text-stone-400" : "text-zinc-700 dark:text-zinc-300"
            }`}>
              {currentQuestion.subtitle}
            </p>
          </div>

          {/* Target Focus Box */}
          {activeFocusText}

          {/* Options Sheet Grid */}
          <div className="grid grid-cols-1 gap-2 pt-2">
            {currentQuestion.options.map((option) => {
              const isSelected = answers[currentQuestion.id] === option.score;

              return (
                <button
                  type="button"
                  key={option.score}
                  id={`choice-q${currentQuestion.id}-s${option.score}`}
                  onClick={() => handleOptionSelect(option.score)}
                  className={`w-full text-left p-4 border transition-all flex items-start gap-4 ${
                    isSelected
                      ? calmMode
                        ? "border-stone-800 dark:border-stone-200 bg-stone-805 text-white dark:bg-stone-100 dark:text-stone-950 rounded-lg shadow-sm font-semibold"
                        : "border-black dark:border-white bg-black dark:bg-white text-white dark:text-black font-bold"
                      : calmMode
                        ? "border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950/40 text-stone-700 dark:text-stone-300 hover:bg-stone-50/50 dark:hover:bg-stone-900 rounded-lg"
                        : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-black dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900"
                  }`}
                >
                  {/* Score badge */}
                  <div className={`w-8 h-8 font-mono flex items-center justify-center text-xs shrink-0 border transition-all ${
                    isSelected
                      ? calmMode
                        ? "bg-white text-stone-800 dark:bg-stone-900 dark:text-stone-200 border-stone-800 dark:border-stone-200 rounded-md font-bold"
                        : "bg-white text-black dark:bg-black dark:text-white border-black dark:border-white font-black"
                      : calmMode
                        ? "bg-stone-50/50 dark:bg-stone-900/60 border-stone-200 dark:border-stone-800 text-stone-500 rounded-md font-bold"
                        : "bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 font-black"
                  }`}>
                    {option.score}
                  </div>

                  {/* Option Label & Details */}
                  <div className="space-y-0.5">
                    <span className={`block text-xs uppercase tracking-wide leading-none pt-1 font-bold ${
                      calmMode ? "text-stone-800 dark:text-stone-100 font-semibold" : ""
                    }`}>
                      {option.label}
                    </span>
                    <span className={`text-[11px] leading-relaxed block ${
                      isSelected 
                        ? calmMode ? "text-stone-200 dark:text-stone-750" : "text-zinc-300 dark:text-zinc-700" 
                        : "text-stone-600 dark:text-stone-400"
                    }`}>
                      {option.desc}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Structured Monochrome Navigation Row */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={handlePrev}
          className={`flex items-center gap-1.5 px-4 py-2 font-bold uppercase tracking-wider text-xs transition-all ${
            calmMode
              ? "border border-stone-250 dark:border-stone-800 text-stone-600 hover:text-stone-800 hover:bg-stone-50/50 dark:text-stone-400 dark:hover:text-stone-200 rounded-lg"
              : "border-2 border-black dark:border-white hover:bg-zinc-100 dark:hover:bg-zinc-850"
          }`}
        >
          <ChevronLeft className="w-4 h-4" />
          {currentIdx === 0 ? "Checklist" : "Previous"}
        </button>

        <button
          type="button"
          id="btn-next-severity"
          onClick={handleNextBtn}
          disabled={answers[currentQuestion.id] === undefined}
          className={`flex items-center gap-1.5 px-5 py-2.5 uppercase text-xs tracking-widest transition-all ${
            answers[currentQuestion.id] === undefined
              ? calmMode
                ? "bg-stone-50 dark:bg-stone-900/40 text-stone-300 dark:text-stone-700 border-stone-200 dark:border-stone-800 cursor-not-allowed rounded-lg"
                : "bg-zinc-100 dark:bg-zinc-900 text-zinc-400 border-zinc-200 dark:border-zinc-800 cursor-not-allowed"
              : calmMode
                ? "bg-stone-800 hover:bg-stone-900 text-white dark:bg-stone-100 dark:hover:bg-white dark:text-stone-950 rounded-lg border border-stone-300 dark:border-stone-700 font-bold"
                : "bg-black dark:bg-white text-white dark:text-black border-black dark:border-white hover:bg-zinc-800 dark:hover:bg-zinc-100 font-black"
          }`}
        >
          {currentIdx === severityQuestions.length - 1 ? "Submit Ratings" : "Next Option"}
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Info notice block */}
      <div className={`p-4 flex items-start gap-3 transition-colors ${
        calmMode
          ? "border border-stone-200 dark:border-stone-800 bg-stone-50/30 dark:bg-stone-900/20 rounded-lg"
          : "border border-black dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900"
      }`}>
        <HelpCircle className={`w-4 h-4 shrink-0 mt-0.5 ${calmMode ? "text-stone-500 dark:text-stone-400" : "text-zinc-700 dark:text-zinc-300"}`} />
        <p className={`text-[10px] font-mono leading-relaxed uppercase tracking-tight ${calmMode ? "text-stone-600 dark:text-stone-400" : "text-zinc-600 dark:text-zinc-400"}`}>
          Clinical Guidance: Ratings should reflect the average occurrence of symptoms over the previous week. Rate the overall severity based on your target obsession and compulsion selections.
        </p>
      </div>
    </div>
  );
}
