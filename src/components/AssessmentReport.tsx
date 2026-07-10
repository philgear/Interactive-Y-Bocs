import React, { useMemo } from "react";
import { Assessment, SymptomItem } from "../types";
import { symptomItems, getSeverityCategory, severityQuestions } from "../data";
import ZamecznikCanvas from "./ZamecznikCanvas";
import { motion } from "motion/react";
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from "recharts";
import { 
  Printer, 
  Download, 
  RotateCcw, 
  Activity, 
  Brain, 
  Eye, 
  CheckCircle2, 
  AlertTriangle, 
  Calendar, 
  User, 
  Award,
  Heart,
  TrendingUp,
  FileText
} from "lucide-react";

interface AssessmentReportProps {
  assessment: Assessment;
  onRestart: () => void;
  pastAssessments: Assessment[];
  calmMode?: boolean;
}

export default function AssessmentReport({
  assessment,
  onRestart,
  pastAssessments,
  calmMode = false
}: AssessmentReportProps) {
  const severity = useMemo(() => {
    return getSeverityCategory(assessment.totalScore);
  }, [assessment.totalScore]);

  // Look up symptom detail
  const upsettingObsession = useMemo(() => {
    if (!assessment.upsettingObsessionId) return null;
    return symptomItems.find(i => i.id === assessment.upsettingObsessionId);
  }, [assessment.upsettingObsessionId]);

  const upsettingCompulsion = useMemo(() => {
    if (!assessment.upsettingCompulsionId) return null;
    return symptomItems.find(i => i.id === assessment.upsettingCompulsionId);
  }, [assessment.upsettingCompulsionId]);

  // Checklist statistics
  const checklistStats = useMemo(() => {
    let obsCount = 0;
    let compCount = 0;
    Object.entries(assessment.checklistAnswers).forEach(([idStr, response]) => {
      const id = parseInt(idStr);
      const item = symptomItems.find(i => i.id === id);
      if (item && response.current) {
        if (item.isObsession) obsCount++;
        else compCount++;
      }
    });
    return { obsCount, compCount };
  }, [assessment.checklistAnswers]);

  // Build chart data for Obsessions vs Compulsions across the 5 dimensions
  const dimensionChartData = useMemo(() => {
    return [
      {
        name: "Time",
        Obsessions: assessment.severityAnswers[1] || 0,
        Compulsions: assessment.severityAnswers[6] || 0,
      },
      {
        name: "Interference",
        Obsessions: assessment.severityAnswers[2] || 0,
        Compulsions: assessment.severityAnswers[7] || 0,
      },
      {
        name: "Distress",
        Obsessions: assessment.severityAnswers[3] || 0,
        Compulsions: assessment.severityAnswers[8] || 0,
      },
      {
        name: "Resistance",
        Obsessions: assessment.severityAnswers[4] || 0,
        Compulsions: assessment.severityAnswers[9] || 0,
      },
      {
        name: "Control",
        Obsessions: assessment.severityAnswers[5] || 0,
        Compulsions: assessment.severityAnswers[10] || 0,
      }
    ];
  }, [assessment.severityAnswers]);

  // Insight interpretation text
  const insightScore = assessment.severityAnswers[11] ?? 0;
  const insightDetails = useMemo(() => {
    if (insightScore === 0) {
      return {
        level: "Excellent Insight",
        desc: "You fully recognize that your obsessions or compulsions are unreasonable, excessive, or senseless. This is highly favorable for psychotherapeutic outcomes (like CBT/ERP).",
        color: "text-emerald-700 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/20"
      };
    } else if (insightScore <= 2) {
      return {
        level: "Good to Moderate Insight",
        desc: "You generally recognize that your thoughts or behaviors may be excessive or irrational, though some doubts or uncertainty may occasionally linger. This is very common in individuals suffering from OCD.",
        color: "text-amber-700 bg-amber-50 dark:text-amber-400 dark:bg-amber-950/20"
      };
    } else {
      return {
        level: "Poor to Absent Insight",
        desc: "You strongly believe your obsessions and compulsions are reasonable, rational, or necessary. This level of conviction can make resisting symptoms extra challenging and may benefit from psychoeducation.",
        color: "text-rose-700 bg-rose-50 dark:text-rose-400 dark:bg-rose-950/20"
      };
    }
  }, [insightScore]);

  // Print function
  const handlePrint = () => {
    window.print();
  };

  // Score timeline comparison if history exists
  const scoreHistoryData = useMemo(() => {
    if (pastAssessments.length === 0) return [];
    // Combine current with past, sort by date
    const all = [...pastAssessments, assessment].sort((a, b) => 
      new Date(a.dateCreated).getTime() - new Date(b.dateCreated).getTime()
    );
    return all.map(item => ({
      date: new Date(item.dateCreated).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
      Score: item.totalScore,
      Obsessions: item.obsessionSubtotal,
      Compulsions: item.compulsiveSubtotal
    }));
  }, [pastAssessments, assessment]);

  return (
    <div className="space-y-8 print:space-y-6">
      {/* Print-only Header */}
      <div className="hidden print:block border-b border-slate-300 pb-4 mb-4">
        <h1 className="text-2xl font-bold text-slate-900">Y-BOCS Clinical Assessment Report</h1>
        <div className="grid grid-cols-3 gap-4 text-xs text-slate-600 mt-2">
          <div><strong>Patient Name:</strong> {assessment.patientInfo.name || "N/A"}</div>
          <div><strong>Date of Birth:</strong> {assessment.patientInfo.dob || "N/A"}</div>
          <div><strong>Date of Assessment:</strong> {new Date(assessment.dateCreated).toLocaleDateString()}</div>
        </div>
      </div>

      {/* Hero Score Widget */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Core Score Ring */}
        <div className={`p-6 shadow-sm flex flex-col items-center justify-center text-center relative overflow-hidden transition-colors ${
          calmMode
            ? "bg-white dark:bg-[#181817]/40 border border-stone-200 dark:border-stone-850 rounded-3xl"
            : "bg-white dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-3xl"
        }`}>
          {!calmMode && <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/40 dark:bg-blue-950/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none" />}
          
          <span className={`text-xs uppercase tracking-widest block mb-4 font-bold ${calmMode ? "text-stone-600 dark:text-stone-400" : "text-slate-400 dark:text-slate-500"}`}>
            Total Y-BOCS Score
          </span>

          <div className="relative flex items-center justify-center mb-4">
            {/* Simple elegant circular SVG progress */}
            <svg className="w-36 h-36 transform -rotate-90">
              <circle
                cx="72"
                cy="72"
                r="64"
                className={calmMode ? "stroke-stone-100 dark:stroke-stone-900/60" : "stroke-slate-100 dark:stroke-slate-900"}
                strokeWidth="10"
                fill="transparent"
              />
              <circle
                cx="72"
                cy="72"
                r="64"
                className={`transition-all duration-1000 ease-out ${
                  calmMode
                    ? "stroke-stone-600 dark:stroke-stone-400"
                    : assessment.totalScore <= 15 ? "stroke-blue-500" :
                    assessment.totalScore <= 23 ? "stroke-amber-500" :
                    assessment.totalScore <= 31 ? "stroke-orange-500" : "stroke-rose-500"
                }`}
                strokeWidth="10"
                strokeDasharray={402}
                strokeDashoffset={402 - (402 * assessment.totalScore) / 40}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className={`text-4xl font-black leading-none ${calmMode ? "text-stone-800 dark:text-stone-100 font-semibold" : "text-slate-800 dark:text-slate-100"}`}>
                {assessment.totalScore}
              </span>
              <span className={`text-xs font-semibold mt-1 ${calmMode ? "text-stone-600 dark:text-stone-400" : "text-slate-400 dark:text-slate-500"}`}>
                of 40 max
              </span>
            </div>
          </div>

          <div className={`px-4 py-1.5 rounded-full border text-xs font-bold ${
            calmMode
              ? "bg-stone-100 dark:bg-stone-900 border-stone-250 dark:border-stone-800 text-stone-700 dark:text-stone-300"
              : severity.color
          }`}>
            {severity.name}
          </div>
        </div>

        {/* Severity Details & Clinical Guidance */}
        <div className={`p-6 shadow-sm flex flex-col justify-between transition-colors ${
          calmMode
            ? "bg-white dark:bg-[#181817]/40 border border-stone-200 dark:border-stone-850 rounded-3xl"
            : "bg-white dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-3xl"
        }`}>
          <div className="space-y-3">
            <h2 className={`text-xs uppercase tracking-wider font-bold ${calmMode ? "text-stone-600 dark:text-stone-400" : "text-slate-400 dark:text-slate-500"}`}>
              Diagnostic Severity Profile
            </h2>
            <p className={`text-sm md:text-base leading-relaxed ${calmMode ? "text-stone-600 dark:text-stone-300" : "text-slate-700 dark:text-slate-200"}`}>
              {severity.description}
            </p>
            <div className={`p-3 rounded-xl text-xs space-y-1.5 transition-colors ${
              calmMode
                ? "bg-stone-50/50 dark:bg-stone-900/40 border border-stone-150 dark:border-stone-800/60"
                : "bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-850"
            }`}>
              <span className={`font-bold block ${calmMode ? "text-stone-700 dark:text-stone-350" : "text-slate-700 dark:text-slate-300"}`}>General Clinical Guidance:</span>
              <p className={`leading-relaxed ${calmMode ? "text-stone-600 dark:text-stone-400" : "text-slate-500 dark:text-slate-400"}`}>
                {assessment.totalScore <= 15 ? (
                  "Your score suggests mild OCD symptoms. Continued self-monitoring, mindfulness tools, and stress-reduction routines can be highly effective."
                ) : assessment.totalScore <= 23 ? (
                  "Moderate OCD symptoms indicate notable impairment. Cognitive Behavioral Therapy (CBT) emphasizing Exposure and Response Prevention (ERP) is the gold standard clinical recommendation."
                ) : (
                  "High symptom scores indicate considerable distress. We strongly advise sharing these results with a licensed therapist, clinical psychologist, or psychiatrist who specializes in OCD and ERP therapy."
                )}
              </p>
            </div>
          </div>

          <div className={`grid grid-cols-2 gap-4 mt-6 pt-4 border-t transition-colors ${calmMode ? "border-stone-150 dark:border-stone-800" : "border-slate-100 dark:border-slate-850"}`}>
            <div>
              <span className={`text-[10px] uppercase font-bold block ${calmMode ? "text-stone-600 dark:text-stone-400" : "text-slate-400"}`}>Obsessions Subscore</span>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className={`text-xl font-extrabold ${calmMode ? "text-stone-700 dark:text-stone-300 font-bold" : "text-blue-600 dark:text-blue-400"}`}>{assessment.obsessionSubtotal}</span>
                <span className={`text-xs ${calmMode ? "text-stone-400 dark:text-stone-600" : "text-slate-400"}`}>/ 20</span>
              </div>
            </div>
            <div>
              <span className={`text-[10px] uppercase font-bold block ${calmMode ? "text-stone-600 dark:text-stone-400" : "text-slate-400"}`}>Compulsions Subscore</span>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className={`text-xl font-extrabold ${calmMode ? "text-stone-600 dark:text-stone-400 font-bold" : "text-emerald-600 dark:text-emerald-400"}`}>{assessment.compulsiveSubtotal}</span>
                <span className={`text-xs ${calmMode ? "text-stone-400 dark:text-stone-600" : "text-slate-400"}`}>/ 20</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Symptom Focus and Pinned Distress Items */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Most Upsetting Obsession */}
        <div className={`p-5 shadow-sm space-y-3 transition-colors ${
          calmMode
            ? "bg-white dark:bg-[#181817]/40 border border-stone-200 dark:border-stone-850 rounded-2xl"
            : "bg-white dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-2xl"
        }`}>
          <div className={`flex items-center gap-2 text-xs font-bold transition-colors ${
            calmMode ? "text-stone-600 dark:text-stone-400" : "text-blue-600 dark:text-blue-400"
          }`}>
            <Brain className="w-4 h-4" />
            <span>PRIMARY DISTRESSING OBSESSION</span>
          </div>

          {upsettingObsession ? (
            <div className="space-y-2">
              <h3 className={`text-sm font-bold leading-snug transition-colors ${
                calmMode ? "text-stone-800 dark:text-stone-100 font-semibold" : "text-slate-800 dark:text-slate-100"
              }`}>
                #{upsettingObsession.id}: {upsettingObsession.text}
              </h3>
              <p className={`text-xs leading-relaxed italic transition-colors ${calmMode ? "text-stone-600 dark:text-stone-400" : "text-slate-500 dark:text-slate-400"}`}>
                <strong>Examples:</strong> {upsettingObsession.examples}
              </p>
            </div>
          ) : (
            <p className="text-xs text-stone-600 dark:text-stone-400 italic">No specific upsetting obsession selected in Part 1.</p>
          )}

          <div className={`rounded-xl p-3 text-[11px] space-y-1.5 mt-2 transition-colors ${
            calmMode
              ? "bg-stone-50/50 dark:bg-stone-900/40 border border-stone-150 dark:border-stone-800/80 text-stone-600 dark:text-stone-400"
              : "bg-slate-50 dark:bg-slate-900 text-slate-500"
          }`}>
            <span className={`font-bold block ${calmMode ? "text-stone-600 dark:text-stone-300" : "text-slate-600 dark:text-slate-400"}`}>Dimension severity ratings:</span>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              <div className="flex justify-between"><span>Time Occupied:</span> <strong className={calmMode ? "text-stone-700 dark:text-stone-300 font-bold" : "text-slate-700 dark:text-slate-300"}>{assessment.severityAnswers[1] ?? 0}/4</strong></div>
              <div className="flex justify-between"><span>Interference:</span> <strong className={calmMode ? "text-stone-700 dark:text-stone-300 font-bold" : "text-slate-700 dark:text-slate-300"}>{assessment.severityAnswers[2] ?? 0}/4</strong></div>
              <div className="flex justify-between"><span>Distress Level:</span> <strong className={calmMode ? "text-stone-700 dark:text-stone-300 font-bold" : "text-slate-700 dark:text-slate-300"}>{assessment.severityAnswers[3] ?? 0}/4</strong></div>
              <div className="flex justify-between"><span>Resistance Effort:</span> <strong className={calmMode ? "text-stone-700 dark:text-stone-300 font-bold" : "text-slate-700 dark:text-slate-300"}>{assessment.severityAnswers[4] ?? 0}/4</strong></div>
              <div className="flex justify-between"><span>Degree of Control:</span> <strong className={calmMode ? "text-stone-700 dark:text-stone-300 font-bold" : "text-slate-700 dark:text-slate-300"}>{assessment.severityAnswers[5] ?? 0}/4</strong></div>
            </div>
          </div>
        </div>

        {/* Most Upsetting Compulsion */}
        <div className={`p-5 shadow-sm space-y-3 transition-colors ${
          calmMode
            ? "bg-white dark:bg-[#181817]/40 border border-stone-200 dark:border-stone-850 rounded-2xl"
            : "bg-white dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-2xl"
        }`}>
          <div className={`flex items-center gap-2 text-xs font-bold transition-colors ${
            calmMode ? "text-stone-600 dark:text-stone-400" : "text-emerald-600 dark:text-emerald-400"
          }`}>
            <Activity className="w-4 h-4" />
            <span>PRIMARY DISTRESSING COMPULSION</span>
          </div>

          {upsettingCompulsion ? (
            <div className="space-y-2">
              <h3 className={`text-sm font-bold leading-snug transition-colors ${
                calmMode ? "text-stone-800 dark:text-stone-100 font-semibold" : "text-slate-800 dark:text-slate-100"
              }`}>
                #{upsettingCompulsion.id}: {upsettingCompulsion.text}
              </h3>
              <p className={`text-xs leading-relaxed italic transition-colors ${calmMode ? "text-stone-600 dark:text-stone-400" : "text-slate-500 dark:text-slate-400"}`}>
                <strong>Examples:</strong> {upsettingCompulsion.examples}
              </p>
            </div>
          ) : (
            <p className="text-xs text-stone-600 dark:text-stone-400 italic">No specific upsetting compulsion selected in Part 1.</p>
          )}

          <div className={`rounded-xl p-3 text-[11px] space-y-1.5 mt-2 transition-colors ${
            calmMode
              ? "bg-stone-50/50 dark:bg-stone-900/40 border border-stone-150 dark:border-stone-800/80 text-stone-600 dark:text-stone-400"
              : "bg-slate-50 dark:bg-slate-900 text-slate-500"
          }`}>
            <span className={`font-bold block ${calmMode ? "text-stone-600 dark:text-stone-300" : "text-slate-600 dark:text-slate-400"}`}>Dimension severity ratings:</span>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              <div className="flex justify-between"><span>Time Occupied:</span> <strong className={calmMode ? "text-stone-700 dark:text-stone-300 font-bold" : "text-slate-700 dark:text-slate-300"}>{assessment.severityAnswers[6] ?? 0}/4</strong></div>
              <div className="flex justify-between"><span>Interference:</span> <strong className={calmMode ? "text-stone-700 dark:text-stone-300 font-bold" : "text-slate-700 dark:text-slate-300"}>{assessment.severityAnswers[7] ?? 0}/4</strong></div>
              <div className="flex justify-between"><span>Distress Level:</span> <strong className={calmMode ? "text-stone-700 dark:text-stone-300 font-bold" : "text-slate-700 dark:text-slate-300"}>{assessment.severityAnswers[8] ?? 0}/4</strong></div>
              <div className="flex justify-between"><span>Resistance Effort:</span> <strong className={calmMode ? "text-stone-700 dark:text-stone-300 font-bold" : "text-slate-700 dark:text-slate-300"}>{assessment.severityAnswers[9] ?? 0}/4</strong></div>
              <div className="flex justify-between"><span>Degree of Control:</span> <strong className={calmMode ? "text-stone-700 dark:text-stone-300 font-bold" : "text-slate-700 dark:text-slate-300"}>{assessment.severityAnswers[10] ?? 0}/4</strong></div>
            </div>
          </div>
        </div>
      </div>

      {/* Dimensional Chart Comparison (Obsessions vs Compulsions) */}
      <div className={`p-6 shadow-sm space-y-4 print:break-inside-avoid transition-colors ${
        calmMode
          ? "bg-white dark:bg-[#181817]/40 border border-stone-200 dark:border-stone-850 rounded-3xl"
          : "bg-white dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-3xl"
      }`}>
        <div>
          <h2 className={`text-xs font-bold uppercase tracking-wider transition-colors ${calmMode ? "text-stone-600 dark:text-stone-400" : "text-slate-400 dark:text-slate-500"}`}>
            Dimensional Analysis Chart
          </h2>
          <p className={`text-xs mt-1 transition-colors ${calmMode ? "text-stone-600 dark:text-stone-400" : "text-slate-500 dark:text-slate-400"}`}>
            This metric cross-examines key OCD vectors. High ratings (3 or 4) on distress and time combined with low control are diagnostic indicators of higher clinical intensity.
          </p>
        </div>

        {/* Recharts Bar Chart */}
        <div className="h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={dimensionChartData}
              margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={calmMode ? "var(--color-stone-200, #e7e5e4)" : "#f1f5f9"} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 500 }} stroke={calmMode ? "#78716c" : "#94a3b8"} />
              <YAxis domain={[0, 4]} ticks={[0, 1, 2, 3, 4]} tick={{ fontSize: 11 }} stroke={calmMode ? "#78716c" : "#94a3b8"} />
              <Tooltip 
                contentStyle={calmMode ? {
                  borderRadius: "12px", 
                  fontSize: "12px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                  backgroundColor: "#1c1917",
                  borderColor: "#44403c",
                  color: "#f5f5f4"
                } : { 
                  borderRadius: "12px", 
                  fontSize: "12px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.05)"
                }} 
              />
              <Legend verticalAlign="top" height={36} iconType="circle" iconSize={8} wrapperStyle={{ fontSize: "11px" }} />
              <Bar dataKey="Obsessions" fill={calmMode ? "#78716c" : "#3b82f6"} radius={[4, 4, 0, 0]} />
              <Bar dataKey="Compulsions" fill={calmMode ? "#a8a29e" : "#10b981"} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Clinical Insight & Symptoms Summary Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Insight Card */}
        <div className={`p-5 shadow-sm space-y-3 transition-colors ${
          calmMode
            ? "bg-white dark:bg-[#181817]/40 border border-stone-200 dark:border-stone-850 rounded-2xl"
            : "bg-white dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-2xl"
        }`}>
          <div className={`flex items-center gap-2 text-xs font-bold transition-colors ${
            calmMode ? "text-stone-600 dark:text-stone-400" : "text-purple-600 dark:text-purple-400"
          }`}>
            <Eye className="w-4 h-4" />
            <span>CLINICAL INSIGHT LEVEL</span>
          </div>

          <div className="space-y-1.5">
            <h3 className={`text-sm font-bold transition-colors ${calmMode ? "text-stone-800 dark:text-stone-100 font-semibold" : "text-slate-800 dark:text-slate-100"}`}>
              Score: {insightScore} / 4 ({insightDetails.level})
            </h3>
            <p className={`text-xs leading-relaxed transition-colors ${calmMode ? "text-stone-600 dark:text-stone-400" : "text-slate-500 dark:text-slate-400"}`}>
              {insightDetails.desc}
            </p>
          </div>
        </div>

        {/* Symptoms Active Count */}
        <div className={`p-5 shadow-sm space-y-3 transition-colors ${
          calmMode
            ? "bg-white dark:bg-[#181817]/40 border border-stone-200 dark:border-stone-850 rounded-2xl"
            : "bg-white dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-2xl"
        }`}>
          <div className={`flex items-center gap-2 text-xs font-bold transition-colors ${
            calmMode ? "text-stone-600 dark:text-stone-400" : "text-blue-600 dark:text-blue-400"
          }`}>
            <CheckCircle2 className="w-4 h-4" />
            <span>ACTIVE CHECKS PROFILE</span>
          </div>

          <div className={`space-y-2 text-xs transition-colors ${calmMode ? "text-stone-600 dark:text-stone-300" : "text-slate-600 dark:text-slate-300"}`}>
            <div className={`flex justify-between py-1 border-b transition-colors ${calmMode ? "border-stone-100 dark:border-stone-850" : "border-slate-50 dark:border-slate-850"}`}>
              <span>Active Obsessions Current:</span>
              <strong className={calmMode ? "text-stone-700 dark:text-stone-300 font-bold" : "text-blue-600 font-bold"}>{checklistStats.obsCount}</strong>
            </div>
            <div className={`flex justify-between py-1 border-b transition-colors ${calmMode ? "border-stone-100 dark:border-stone-850" : "border-slate-50 dark:border-slate-850"}`}>
              <span>Active Compulsions Current:</span>
              <strong className={calmMode ? "text-stone-600 dark:text-stone-400 font-bold" : "text-emerald-600 font-bold"}>{checklistStats.compCount}</strong>
            </div>
            <div className="flex justify-between py-1">
              <span>Total Current Checklist:</span>
              <strong className={`font-extrabold transition-colors ${calmMode ? "text-stone-800 dark:text-stone-200" : "text-slate-800 dark:text-slate-200"}`}>{checklistStats.obsCount + checklistStats.compCount} items</strong>
            </div>
          </div>
        </div>

        {/* Patient Profile Details */}
        <div className={`p-5 shadow-sm space-y-3 transition-colors ${
          calmMode
            ? "bg-white dark:bg-[#181817]/40 border border-stone-200 dark:border-stone-850 rounded-2xl"
            : "bg-white dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-2xl"
        }`}>
          <div className={`flex items-center gap-2 text-xs font-bold transition-colors ${
            calmMode ? "text-stone-600 dark:text-stone-400" : "text-slate-500 dark:text-slate-400"
          }`}>
            <User className="w-4 h-4" />
            <span>PATIENT ASSIGNED INFO</span>
          </div>

          <div className={`space-y-2 text-xs transition-colors ${calmMode ? "text-stone-600 dark:text-stone-300" : "text-slate-600 dark:text-slate-300"}`}>
            <div className={`flex justify-between py-1 border-b transition-colors ${calmMode ? "border-stone-100 dark:border-stone-850" : "border-slate-50 dark:border-slate-850"}`}>
              <span>Patient Name:</span>
              <strong className={`font-semibold transition-colors ${calmMode ? "text-stone-800 dark:text-stone-200 font-medium" : "text-slate-800 dark:text-slate-200"}`}>{assessment.patientInfo.name || "Anonymous"}</strong>
            </div>
            <div className={`flex justify-between py-1 border-b transition-colors ${calmMode ? "border-stone-100 dark:border-stone-850" : "border-slate-50 dark:border-slate-850"}`}>
              <span>Date of Birth:</span>
              <strong className={`font-semibold transition-colors ${calmMode ? "text-stone-800 dark:text-stone-200 font-medium" : "text-slate-800 dark:text-slate-200"}`}>{assessment.patientInfo.dob || "Unspecified"}</strong>
            </div>
            <div className="flex justify-between py-1">
              <span>Assessed On:</span>
              <strong className={`font-semibold transition-colors ${calmMode ? "text-stone-800 dark:text-stone-200 font-medium" : "text-slate-800 dark:text-slate-200"}`}>{new Date(assessment.dateCreated).toLocaleDateString()}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Wojciech Zamecznik Therapeutic Calm Section */}
      <div className="print:hidden">
        <ZamecznikCanvas calmMode={calmMode} />
      </div>

      {/* Timeline Comparison History (if available) */}
      {scoreHistoryData.length > 1 && (
        <div className={`p-6 shadow-sm space-y-4 print:break-inside-avoid transition-colors ${
          calmMode
            ? "bg-white dark:bg-[#181817]/40 border border-stone-200 dark:border-stone-850 rounded-3xl"
            : "bg-white dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-3xl"
        }`}>
          <div className="flex items-center gap-2">
            <TrendingUp className={`w-5 h-5 transition-colors ${calmMode ? "text-stone-600 dark:text-stone-400" : "text-blue-600 dark:text-blue-400"}`} />
            <div>
              <h2 className={`text-sm font-bold transition-colors ${calmMode ? "text-stone-800 dark:text-stone-100 font-semibold" : "text-slate-800 dark:text-slate-100"}`}>
                Symptom Severity Progress Timeline
              </h2>
              <p className={`text-xs transition-colors ${calmMode ? "text-stone-600 dark:text-stone-400" : "text-slate-500 dark:text-slate-400"}`}>
                Compare your current Y-BOCS scores against previous clinical checkpoints to monitor clinical progress or ERP therapy response.
              </p>
            </div>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scoreHistoryData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={calmMode ? "var(--color-stone-200, #e7e5e4)" : "#f1f5f9"} />
                <XAxis dataKey="date" stroke={calmMode ? "#78716c" : "#94a3b8"} tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 40]} ticks={[0, 10, 20, 30, 40]} stroke={calmMode ? "#78716c" : "#94a3b8"} tick={{ fontSize: 11 }} />
                <Tooltip 
                  contentStyle={calmMode ? {
                    borderRadius: "12px", 
                    fontSize: "12px",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                    backgroundColor: "#1c1917",
                    borderColor: "#44403c",
                    color: "#f5f5f4"
                  } : { 
                    borderRadius: "12px", 
                    fontSize: "12px",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.05)"
                  }} 
                />
                <Legend verticalAlign="top" height={36} iconType="circle" iconSize={8} wrapperStyle={{ fontSize: "11px" }} />
                <Bar name="Obsessions Subtotal" dataKey="Obsessions" stackId="a" fill={calmMode ? "#d6d3d1" : "#93c5fd"} />
                <Bar name="Compulsions Subtotal" dataKey="Compulsions" stackId="a" fill={calmMode ? "#e7e5e4" : "#a7f3d0"} />
                <Bar name="Total Y-BOCS Score" dataKey="Score" fill={calmMode ? "#57534e" : "#3b82f6"} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Report Footer / Actions */}
      <div className={`flex flex-col sm:flex-row gap-3 items-center justify-between pt-6 border-t print:hidden transition-colors ${
        calmMode ? "border-stone-150 dark:border-stone-850" : "border-slate-150 dark:border-slate-850"
      }`}>
        <button
          type="button"
          onClick={onRestart}
          className={`w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 border rounded-xl text-sm font-bold transition-all ${
            calmMode
              ? "border-stone-200 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-900/40 text-stone-700 dark:text-stone-300"
              : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl text-slate-700 dark:text-slate-300"
          }`}
        >
          <RotateCcw className="w-4 h-4" />
          Retake Y-BOCS Assessment
        </button>

        <div className="flex gap-3 w-full sm:w-auto">
          <button
            type="button"
            id="btn-print-report"
            onClick={handlePrint}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold transition-all shadow-sm ${
              calmMode
                ? "bg-stone-900 hover:bg-stone-800 dark:bg-stone-100 dark:hover:bg-white text-white dark:text-stone-950"
                : "bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-950"
            }`}
          >
            <Printer className="w-4 h-4" />
            Print / Save PDF Report
          </button>
        </div>
      </div>

      {/* Printable Clinical Notice */}
      <div className="hidden print:block text-[10px] text-slate-400 mt-8 pt-4 border-t border-dashed border-slate-300 text-center">
        The Yale-Brown Obsessive-Compulsive Scale (Y-BOCS) is a gold-standard diagnostic checklist and scale. 
        This document is for clinical reporting and informational purposes. It does not replace a licensed medical evaluation.
      </div>
    </div>
  );
}
