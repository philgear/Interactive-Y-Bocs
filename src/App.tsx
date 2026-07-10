import React, { useState, useEffect, useMemo } from "react";
import { PatientInfo, SymptomResponse, Assessment } from "./types";
import { symptomItems, severityQuestions, getSeverityCategory } from "./data";
import SymptomChecklist from "./components/SymptomChecklist";
import SeverityScale from "./components/SeverityScale";
import AssessmentReport from "./components/AssessmentReport";
import ZamecznikCanvas from "./components/ZamecznikCanvas";
import { ClinicalEducationHub } from "./components/ClinicalEducationHub";
import { motion, AnimatePresence } from "motion/react";
import { 
  ShieldAlert, 
  Brain, 
  User, 
  Calendar, 
  ArrowRight, 
  Clock, 
  Heart, 
  Activity, 
  FileText, 
  ChevronRight,
  ClipboardList,
  History,
  Trash2,
  Stethoscope,
  Sun,
  Moon,
  Download,
  Upload
} from "lucide-react";

export default function App() {
  const [step, setStep] = useState<"welcome" | "checklist" | "severity" | "report">("welcome");
  
  // Calm Therapeutic Mode is locked to true all throughout for a consistent, soothing experience
  const calmMode = true;

  // Dark/light mode state (defaults to light mode/white mode or matches system preference)
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("ybocs_theme");
      if (saved !== null) {
        return saved === "dark";
      }
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      if (darkMode) {
        document.documentElement.classList.add("dark");
        localStorage.setItem("ybocs_theme", "dark");
      } else {
        document.documentElement.classList.remove("dark");
        localStorage.setItem("ybocs_theme", "light");
      }
    } catch (e) {
      console.error(e);
    }
  }, [darkMode]);
  
  // Patient Details
  const [patientName, setPatientName] = useState("");
  const [patientDob, setPatientDob] = useState("");
  
  // Assessment state
  const [checklistAnswers, setChecklistAnswers] = useState<Record<number, SymptomResponse>>({});
  const [upsettingObsessionId, setUpsettingObsessionId] = useState<number | null>(null);
  const [upsettingCompulsionId, setUpsettingCompulsionId] = useState<number | null>(null);
  const [severityAnswers, setSeverityAnswers] = useState<Record<number, number>>({});
  
  // Saved Assessments history
  const [pastAssessments, setPastAssessments] = useState<Assessment[]>([]);
  const [activeReport, setActiveReport] = useState<Assessment | null>(null);

  // Load past assessments from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("ybocs_history");
      if (stored) {
        setPastAssessments(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load history from localStorage:", e);
    }
  }, []);

  const handleSymptomChange = (id: number, type: "past" | "current", value: boolean) => {
    setChecklistAnswers(prev => {
      const current = prev[id] || { past: false, current: false };
      return {
        ...prev,
        [id]: {
          ...current,
          [type]: value
        }
      };
    });
  };

  const handleSelectUpsetting = (type: "obsession" | "compulsion", id: number | null) => {
    if (type === "obsession") {
      setUpsettingObsessionId(id);
    } else {
      setUpsettingCompulsionId(id);
    }
  };

  const handleSeverityChange = (questionId: number, score: number) => {
    setSeverityAnswers(prev => ({
      ...prev,
      [questionId]: score
    }));
  };

  // Submit and calculate
  const handleSubmitAssessment = () => {
    // Totals logic:
    // Obsession subtotal is sum of severity answers 1 to 5
    let obsSubtotal = 0;
    for (let i = 1; i <= 5; i++) {
      obsSubtotal += severityAnswers[i] ?? 0;
    }

    // Compulsive subtotal is sum of severity answers 6 to 10
    let compSubtotal = 0;
    for (let i = 6; i <= 10; i++) {
      compSubtotal += severityAnswers[i] ?? 0;
    }

    const total = obsSubtotal + compSubtotal;
    const severityCat = getSeverityCategory(total).name;

    const newAssessment: Assessment = {
      id: Math.random().toString(36).substring(2, 9),
      patientInfo: {
        name: patientName.trim() || "Anonymous",
        dob: patientDob || "Not specified",
        date: new Date().toLocaleDateString()
      },
      checklistAnswers,
      upsettingObsessionId,
      upsettingCompulsionId,
      severityAnswers,
      obsessionSubtotal: obsSubtotal,
      compulsiveSubtotal: compSubtotal,
      totalScore: total,
      severityCategory: severityCat,
      dateCreated: new Date().toISOString()
    };

    const updated = [newAssessment, ...pastAssessments];
    setPastAssessments(updated);
    localStorage.setItem("ybocs_history", JSON.stringify(updated));
    setActiveReport(newAssessment);
    setStep("report");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleRestart = () => {
    setChecklistAnswers({});
    setUpsettingObsessionId(null);
    setUpsettingCompulsionId(null);
    setSeverityAnswers({});
    setActiveReport(null);
    setStep("welcome");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this past assessment?")) {
      const updated = pastAssessments.filter(item => item.id !== id);
      setPastAssessments(updated);
      localStorage.setItem("ybocs_history", JSON.stringify(updated));
    }
  };

  const handleLoadPastAssessment = (assessment: Assessment) => {
    setActiveReport(assessment);
    setStep("report");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleExportHistory = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(pastAssessments, null, 2));
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `ybocs_clinical_records_${new Date().toISOString().slice(0, 10)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (e) {
      console.error("Failed to export history:", e);
      alert("Failed to export clinical records.");
    }
  };

  const handleImportHistory = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], "UTF-8");
      fileReader.onload = (event) => {
        try {
          const imported = JSON.parse(event.target?.result as string);
          if (Array.isArray(imported)) {
            const isValid = imported.every(item => item && item.id && item.patientInfo && typeof item.totalScore === "number");
            if (isValid) {
              setPastAssessments(prev => {
                const merged = [...imported];
                prev.forEach(item => {
                  if (!merged.some(m => m.id === item.id)) {
                    merged.push(item);
                  }
                });
                merged.sort((a, b) => new Date(b.dateCreated).getTime() - new Date(a.dateCreated).getTime());
                localStorage.setItem("ybocs_history", JSON.stringify(merged));
                return merged;
              });
              alert(`Successfully imported ${imported.length} assessment record(s).`);
            } else {
              alert("Invalid clinical record format.");
            }
          } else {
            alert("Record file should be a valid list of assessments.");
          }
        } catch (err) {
          console.error(err);
          alert("Failed to parse JSON file.");
        }
      };
    }
  };

  const startNewAssessment = (e: React.FormEvent) => {
    e.preventDefault();
    setStep("checklist");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-300 ${
      calmMode 
        ? "bg-[#faf9f6] text-stone-800 selection:bg-stone-200 dark:bg-[#141413] dark:text-stone-200" 
        : "min-h-screen bg-slate-50 text-slate-800 selection:bg-blue-100 dark:bg-slate-950 dark:text-slate-100"
    }`}>
      
      {/* Dynamic Header */}
      <header className={`sticky top-0 z-50 backdrop-blur-md border-b px-4 py-3 md:py-4 print:hidden transition-colors ${
        calmMode
          ? "bg-[#faf9f6]/90 border-stone-200 dark:bg-[#141413]/90 dark:border-stone-800"
          : "bg-white/80 dark:bg-slate-950/80 border-slate-150 dark:border-slate-850"
      }`}>
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors shrink-0 ${
              calmMode
                ? "bg-stone-100 text-stone-700 dark:bg-stone-900 dark:text-stone-300 border border-stone-200 dark:border-stone-800"
                : "bg-blue-600 text-white shadow-md shadow-blue-500/20"
            }`}>
              <Stethoscope className="w-4.5 h-4.5" />
            </div>
            <div>
              <h1 className={`text-sm md:text-base font-bold tracking-tight transition-colors ${
                calmMode ? "text-stone-900 dark:text-stone-100 font-semibold" : "text-slate-900 dark:text-white font-extrabold"
              }`}>
                Yale-Brown Obsessive-Compulsive Scale
              </h1>
              <span className="text-[10px] md:text-xs text-stone-600 dark:text-stone-400 block uppercase font-mono tracking-wider leading-none mt-0.5">
                Clinical Companion Tool
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            {/* Theme Toggle Button */}
            <button
              type="button"
              id="btn-toggle-theme"
              onClick={() => setDarkMode(prev => !prev)}
              className="text-[11px] px-3 py-1.5 rounded-lg border font-mono uppercase tracking-wider transition-all flex items-center gap-2 bg-stone-100 text-stone-700 border-stone-300 hover:bg-stone-200/60 dark:bg-stone-900 dark:text-stone-300 dark:border-stone-800 dark:hover:bg-stone-850/60 cursor-pointer"
              title={darkMode ? "Switch to Light (White) Mode" : "Switch to Dark Mode"}
            >
              {darkMode ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Stepper progress indicator */}
      {step !== "welcome" && (
        <div className={`border-b py-3 px-4 print:hidden transition-colors ${
          calmMode
            ? "bg-stone-100/30 border-stone-200 dark:bg-stone-900/10 dark:border-stone-800"
            : "bg-slate-100 dark:bg-slate-900/40 border-b border-slate-150 dark:border-slate-850"
        }`}>
          <div className="max-w-5xl mx-auto flex items-center justify-center gap-3 sm:gap-6 text-xs font-bold font-mono">
            <span className={`flex items-center gap-1.5 transition-all ${
              step === "checklist" 
                ? calmMode ? "text-stone-900 dark:text-stone-100 underline underline-offset-4" : "text-blue-600 dark:text-blue-400" 
                : "text-stone-400 dark:text-stone-600"
            }`}>
              <ClipboardList className="w-4 h-4 shrink-0" />
              1: Checklist
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-stone-300 dark:text-stone-700" />
            <span className={`flex items-center gap-1.5 transition-all ${
              step === "severity" 
                ? calmMode ? "text-stone-900 dark:text-stone-100 underline underline-offset-4" : "text-blue-600 dark:text-blue-400" 
                : "text-stone-400 dark:text-stone-600"
            }`}>
              <Activity className="w-4 h-4 shrink-0" />
              2: Severity
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-stone-300 dark:text-stone-700" />
            <span className={`flex items-center gap-1.5 transition-all ${
              step === "report" 
                ? calmMode ? "text-stone-900 dark:text-stone-100 underline underline-offset-4" : "text-blue-600 dark:text-blue-400" 
                : "text-stone-400 dark:text-stone-600"
            }`}>
              <FileText className="w-4 h-4 shrink-0" />
              Report
            </span>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 py-8 px-4 md:py-12">
        <div className="max-w-5xl mx-auto">
          <AnimatePresence mode="wait">
            
            {/* Step 1: Welcome/Patient Info */}
            {step === "welcome" && (
              <motion.div
                key="welcome"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-8"
              >
                {/* Left side: Definitions & Instructions */}
                <div className="lg:col-span-2 space-y-6">
                  <div className="space-y-2">
                    <span className={`text-[10px] font-mono uppercase tracking-widest px-2.5 py-1 rounded transition-colors ${
                      calmMode
                        ? "bg-stone-100 text-stone-600 dark:bg-stone-900/60 dark:text-stone-400 border border-stone-200 dark:border-stone-800"
                        : "bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400 font-bold"
                    }`}>
                      Gold-Standard Diagnostic Scale
                    </span>
                    <h2 className={`text-2xl md:text-3xl tracking-tight transition-colors ${
                      calmMode ? "text-stone-950 dark:text-stone-50 font-semibold" : "text-slate-900 dark:text-white font-black"
                    }`}>
                      Interactive Yale-Brown Obsessive-Compulsive Scale
                    </h2>
                    <p className={`text-xs md:text-sm leading-relaxed transition-colors ${
                      calmMode ? "text-stone-500 dark:text-stone-400" : "text-slate-500 dark:text-slate-400"
                    }`}>
                      The Y-BOCS is a semi-structured clinician-administered checklist and rating scale designed to quantify the severity of Obsessive-Compulsive Disorder (OCD) symptoms over time. Learn more in the original{" "}
                      <a
                        href="https://pubmed.ncbi.nlm.nih.gov/2684084/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-stone-100 font-medium transition-colors"
                      >
                        Y-BOCS validation study by Goodman et al. (1989)
                      </a>.
                    </p>
                  </div>

                  {/* Core Definitions */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    <div className={`p-5 rounded-xl border transition-colors relative overflow-hidden ${
                      calmMode
                        ? "bg-white dark:bg-stone-900/20 border-stone-200 dark:border-stone-800"
                        : "bg-white dark:bg-slate-900 border-slate-150 dark:border-slate-850 shadow-sm"
                    }`}>
                      {!calmMode && <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 dark:bg-blue-950/20 rounded-full blur-2xl -mr-6 -mt-6" />}
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-[10px] font-mono tracking-wider ${
                        calmMode
                          ? "bg-stone-100 text-stone-600 dark:bg-stone-900/60 dark:text-stone-400 border border-stone-200 dark:border-stone-800"
                          : "bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400"
                      }`}>
                        OBS
                      </div>
                      <h3 className={`font-bold mt-2 ${calmMode ? "text-stone-900 dark:text-stone-100" : "text-slate-800 dark:text-white"}`}>Obsessions</h3>
                      <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed mt-1">
                        Unwelcomed, distressing thoughts, mental images, or impulses that repeatedly enter your mind against your will. They generate intense discomfort and don't fit your true values or character.
                      </p>
                    </div>

                    <div className={`p-5 rounded-xl border transition-colors relative overflow-hidden ${
                      calmMode
                        ? "bg-white dark:bg-stone-900/20 border-stone-200 dark:border-stone-800"
                        : "bg-white dark:bg-slate-900 border-slate-150 dark:border-slate-850 shadow-sm"
                    }`}>
                      {!calmMode && <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50 dark:bg-emerald-950/20 rounded-full blur-2xl -mr-6 -mt-6" />}
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-[10px] font-mono tracking-wider ${
                        calmMode
                          ? "bg-stone-100 text-stone-600 dark:bg-stone-900/60 dark:text-stone-400 border border-stone-200 dark:border-stone-800"
                          : "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400"
                      }`}>
                        COM
                      </div>
                      <h3 className={`font-bold mt-2 ${calmMode ? "text-stone-900 dark:text-stone-100" : "text-slate-800 dark:text-white"}`}>Compulsions</h3>
                      <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed mt-1">
                        Behaviors or mental acts you feel strongly driven to perform to reduce the anxiety triggered by obsessions. Doing them provides temporary relief but soon fuels the cycle again.
                      </p>
                    </div>
                  </div>

                  {/* Disclaimer alert */}
                  <div className={`p-4 border rounded-xl flex gap-3 text-xs leading-relaxed transition-colors ${
                    calmMode
                      ? "bg-stone-100/30 border-stone-200 text-stone-600 dark:bg-stone-900/20 dark:border-stone-800 dark:text-stone-400"
                      : "bg-amber-50 border-amber-100 text-slate-600 dark:bg-amber-950/20 dark:border-amber-900 dark:text-slate-300"
                  }`}>
                    <ShieldAlert className={`w-4 h-4 shrink-0 mt-0.5 ${calmMode ? "text-stone-400" : "text-amber-600 dark:text-amber-500"}`} />
                    <div className="space-y-1">
                      <span className={`font-bold block ${calmMode ? "text-stone-800 dark:text-stone-200" : "text-amber-800 dark:text-amber-400"}`}>Patient Clinical Guidance Disclaimer</span>
                      <p>
                        This tool is an interactive self-report adaptation of the clinical Y-BOCS. It serves to record active symptoms and provide clinical-severity insights. This diagnostic score summary should be discussed with a certified clinician, psychiatrist, or OCD therapy specialist to guide formal therapeutic plans.
                      </p>
                    </div>
                  </div>

                  {/* Clinical Education Hub */}
                  <ClinicalEducationHub calmMode={calmMode} />

                  {/* Past Assessments History */}
                  <div className="space-y-3 pt-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200 dark:border-stone-800 pb-2">
                      <div className="flex items-center gap-2 text-stone-600 dark:text-stone-400">
                        <History className="w-4 h-4" />
                        <h3 className="text-xs font-mono uppercase tracking-wider font-bold">Your Assessment Checkpoints</h3>
                      </div>
                      
                      <div className="flex items-center gap-1.5 self-end sm:self-auto">
                        <button
                          type="button"
                          onClick={handleExportHistory}
                          disabled={pastAssessments.length === 0}
                          className={`flex items-center gap-1 px-2 py-1 rounded text-[10px] font-mono uppercase tracking-wider border transition-colors ${
                            pastAssessments.length === 0
                              ? "opacity-40 cursor-not-allowed border-stone-200 text-stone-400 dark:border-stone-800"
                              : "border-stone-250 text-stone-600 bg-stone-50 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-400 dark:bg-stone-900/40 dark:hover:bg-stone-800 cursor-pointer"
                          }`}
                          title="Export all saved clinical records as a backup JSON file"
                        >
                          <Download className="w-3 h-3" />
                          Export
                        </button>
                        
                        <label
                          htmlFor="import-records-input"
                          className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-mono uppercase tracking-wider border border-stone-250 text-stone-600 bg-stone-50 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-400 dark:bg-stone-900/40 dark:hover:bg-stone-800 cursor-pointer transition-colors"
                          title="Import clinical record JSON files"
                        >
                          <Upload className="w-3 h-3" />
                          Import
                        </label>
                        <input
                          type="file"
                          id="import-records-input"
                          className="hidden"
                          accept=".json"
                          onChange={handleImportHistory}
                        />
                      </div>
                    </div>

                    {pastAssessments.length > 0 ? (
                      <div className="grid grid-cols-1 gap-2.5 max-h-60 overflow-y-auto pr-1">
                        {pastAssessments.map((item) => {
                          const severityInfo = getSeverityCategory(item.totalScore);
                          return (
                            <div
                              key={item.id}
                              onClick={() => handleLoadPastAssessment(item)}
                              className={`rounded-xl p-3.5 flex items-center justify-between text-xs cursor-pointer transition-colors ${
                                calmMode
                                  ? "bg-white dark:bg-stone-900/20 hover:bg-stone-100/30 dark:hover:bg-stone-900/60 border border-stone-200 dark:border-stone-800"
                                  : "bg-white dark:bg-slate-900 hover:bg-slate-50/50 dark:hover:bg-slate-850/50 border border-slate-150 dark:border-slate-850"
                              }`}
                            >
                              <div className="space-y-1">
                                <span className={`font-bold block ${calmMode ? "text-stone-850 dark:text-stone-200" : "text-slate-800 dark:text-slate-200"}`}>
                                  Score: {item.totalScore} / 40 ({item.severityCategory})
                                </span>
                                <div className="flex items-center gap-3 text-[10px] text-stone-400">
                                  <span className="flex items-center gap-1 font-mono">
                                    <User className="w-3 h-3" />
                                    {item.patientInfo.name}
                                  </span>
                                  <span className="flex items-center gap-1 font-mono">
                                    <Calendar className="w-3 h-3" />
                                    {new Date(item.dateCreated).toLocaleDateString()}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center gap-3">
                                <span className={
                                  calmMode
                                    ? "px-2 py-0.5 rounded font-mono text-[10px] border border-stone-250 text-stone-600 bg-stone-50 dark:border-stone-700 dark:text-stone-400 dark:bg-stone-900/40"
                                    : `px-2 py-0.5 rounded-full font-bold text-[10px] border ${severityInfo.color}`
                                }>
                                  {severityInfo.name}
                                </span>
                                <button
                                  type="button"
                                  onClick={(e) => handleDeleteHistoryItem(item.id, e)}
                                  className={`p-1 rounded-lg transition-colors ${
                                    calmMode
                                      ? "text-stone-400 hover:text-stone-700 hover:bg-stone-100/50 dark:hover:bg-stone-900/50"
                                      : "text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                                  }`}
                                  title="Delete checkmark"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="rounded-xl border border-dashed border-stone-200 dark:border-stone-800/80 p-6 text-center text-stone-500 dark:text-stone-400 text-xs">
                        No past clinical checkpoints recorded on this browser yet. If you have an exported clinical records backup file (.json), click Import above to restore it.
                      </div>
                    )}
                  </div>
                </div>

                {/* Right side: Patient Form & Launcher */}
                <div className="space-y-6 h-fit">
                  <div className={`rounded-xl p-6 transition-colors space-y-6 ${
                    calmMode
                      ? "bg-white dark:bg-stone-900/20 border border-stone-200 dark:border-stone-800"
                      : "bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 shadow-sm"
                  }`}>
                    <div>
                      <h3 className={`text-base font-bold transition-colors ${calmMode ? "text-stone-900 dark:text-stone-100" : "text-slate-900 dark:text-white"}`}>
                        Start Assessment
                      </h3>
                      <p className="text-xs text-stone-600 dark:text-stone-400 mt-1">
                        Enter basic credentials to initiate your evaluation. We support pseudonyms for complete confidentiality.
                      </p>
                    </div>

                    <form onSubmit={startNewAssessment} className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-stone-600 dark:text-stone-400 uppercase tracking-wider block font-mono">
                          Patient Name / Identifier
                        </label>
                        <div className="relative">
                          <User className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
                          <input
                            type="text"
                            placeholder="e.g. Patient Alpha / Anon"
                            required
                            value={patientName}
                            onChange={(e) => setPatientName(e.target.value)}
                            className={`w-full pl-9 pr-4 py-2 bg-transparent border rounded-lg focus:outline-none text-xs transition-colors ${
                              calmMode
                                ? "border-stone-200 focus:border-stone-400 dark:border-stone-800 dark:focus:border-stone-600"
                                : "border-slate-200 focus:ring-2 focus:ring-blue-500/25 dark:border-slate-850"
                            }`}
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-stone-600 dark:text-stone-400 uppercase tracking-wider block font-mono">
                          Date of Birth (Optional)
                        </label>
                        <div className="relative">
                          <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
                          <input
                            type="text"
                            placeholder="MM/DD/YYYY"
                            value={patientDob}
                            onChange={(e) => setPatientDob(e.target.value)}
                            className={`w-full pl-9 pr-4 py-2 bg-transparent border rounded-lg focus:outline-none text-xs transition-colors ${
                              calmMode
                                ? "border-stone-200 focus:border-stone-400 dark:border-stone-800 dark:focus:border-stone-600"
                                : "border-slate-200 focus:ring-2 focus:ring-blue-500/25 dark:border-slate-850"
                            }`}
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        id="btn-start-evaluation"
                        className={`w-full py-3 rounded-lg text-xs font-mono uppercase tracking-widest font-black flex items-center justify-center gap-2 transition-all ${
                          calmMode
                            ? "bg-stone-800 hover:bg-stone-900 text-white dark:bg-stone-100 dark:hover:bg-white dark:text-stone-950 border border-stone-300 dark:border-stone-700"
                            : "bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/10 hover:scale-[1.01]"
                        }`}
                      >
                        Begin Assessment
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </form>

                    <div className={`border-t pt-4 text-[11px] space-y-2 transition-colors ${
                      calmMode ? "border-stone-100 dark:border-stone-800 text-stone-600 dark:text-stone-400" : "border-slate-100 dark:border-slate-850 text-slate-400 dark:text-slate-500"
                    }`}>
                      <span className="font-bold block font-mono uppercase tracking-tight text-[10px]">Assessed Dimensions include:</span>
                      <ul className="list-disc pl-4 space-y-1 font-mono text-[10px]">
                        <li>Symptom Checklist (58 entries)</li>
                        <li>Distress and Control severity profiles</li>
                        <li>Clinical Insight evaluations</li>
                      </ul>
                    </div>
                  </div>
                  <ZamecznikCanvas calmMode={calmMode} />
                </div>
              </motion.div>
            )}

            {/* Step 2: Symptom Checklist */}
            {step === "checklist" && (
              <motion.div
                key="checklist"
                initial={calmMode ? { opacity: 0 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <SymptomChecklist
                  answers={checklistAnswers}
                  onChange={handleSymptomChange}
                  upsettingObsessionId={upsettingObsessionId}
                  upsettingCompulsionId={upsettingCompulsionId}
                  onSelectUpsetting={handleSelectUpsetting}
                  onNext={() => setStep("severity")}
                  onBack={() => setStep("welcome")}
                  calmMode={calmMode}
                />
              </motion.div>
            )}

            {/* Step 3: Severity Rating */}
            {step === "severity" && (
              <motion.div
                key="severity"
                initial={calmMode ? { opacity: 0 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <SeverityScale
                  answers={severityAnswers}
                  onAnswerChange={handleSeverityChange}
                  upsettingObsessionId={upsettingObsessionId}
                  upsettingCompulsionId={upsettingCompulsionId}
                  onNext={handleSubmitAssessment}
                  onBack={() => setStep("checklist")}
                  calmMode={calmMode}
                />
              </motion.div>
            )}

            {/* Step 4: Report dashboard */}
            {step === "report" && activeReport && (
              <motion.div
                key="report"
                initial={calmMode ? { opacity: 0 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <AssessmentReport
                  assessment={activeReport}
                  onRestart={handleRestart}
                  pastAssessments={pastAssessments.filter(item => item.id !== activeReport.id)}
                  calmMode={calmMode}
                />
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </main>

      {/* Elegant minimalist Footer styled with consistent Calm Theme */}
      <footer className="py-6 border-t border-stone-200 dark:border-stone-800/80 px-4 mt-auto text-center text-xs text-stone-600 dark:text-stone-400 bg-[#faf9f6]/90 dark:bg-[#141413]/90 print:hidden">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <span>
            © 2026 Yale-Brown Obsessive-Compulsive Scale (Y-BOCS) Clinical Companion. All rights reserved.
          </span>
          <div className="flex flex-wrap gap-x-4 gap-y-1 justify-center">
            <a
              href="https://pubmed.ncbi.nlm.nih.gov/2684084/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 underline decoration-stone-200 dark:decoration-stone-800 transition-colors"
            >
              Y-BOCS Validation Study (PubMed)
            </a>
            <span className="text-stone-300 dark:text-stone-800">•</span>
            <span className="text-stone-600 dark:text-stone-400">Clinical-Grade Assessment</span>
            <span className="text-stone-300 dark:text-stone-800">•</span>
            <span className="text-stone-600 dark:text-stone-400">Secure Client Sandbox</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
