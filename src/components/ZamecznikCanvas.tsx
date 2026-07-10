import React, { useRef, useEffect, useState } from "react";
import { Play, Pause, RefreshCw, Sliders, Info, Eye } from "lucide-react";

interface ZamecznikCanvasProps {
  calmMode?: boolean;
}

export default function ZamecznikCanvas({ calmMode = true }: ZamecznikCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [spiralType, setSpiralType] = useState<"archimedean" | "oscilloscope" | "solarized_sine">("archimedean");
  const [speed, setSpeed] = useState(15); // multiplier
  const [frequency, setSpiralFrequency] = useState(4); // frequency / density of the loops
  const [showSettings, setShowSettings] = useState(false);
  const [waveAmplitude, setWaveAmplitude] = useState(40);
  const [lineThickness, setLineThickness] = useState(1.5);

  const requestRef = useRef<number | null>(null);
  const rotationRef = useRef(0);

  // Zamecznik mathematical renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Handle high DPI displays for crisp line rendering, which was essential for Zamecznik's structural graphics
    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      
      const width = parent.clientWidth || 400;
      const height = parent.clientHeight || 350;
      
      const dpr = window.devicePixelRatio || 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      
      ctx.scale(dpr, dpr);
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Frame drawing routine
    const draw = () => {
      if (!canvas || !ctx) return;
      
      const width = canvas.width / (window.devicePixelRatio || 1);
      const height = canvas.height / (window.devicePixelRatio || 1);
      const centerX = width / 2;
      const centerY = height / 2;

      // Zamecznik's high contrast & exposure effect backgrounds
      ctx.fillStyle = "transparent";
      ctx.clearRect(0, 0, width, height);

      // Draw subtle mathematical architectural grid lines (another trademark of Zamecznik's spatial layouts)
      ctx.strokeStyle = "rgba(120, 113, 107, 0.08)";
      ctx.lineWidth = 0.5;
      
      // Grid spacing
      const gridSize = 30;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw mathematical curve
      ctx.lineWidth = lineThickness;
      
      // In Zamecznik's photographic works, exposure trails have solarized glowing colors
      // We will use standard color vectors based on light/dark mode compatibility
      const isDark = document.documentElement.classList.contains("dark");
      
      // Gradient for solarized effect
      const grad = ctx.createRadialGradient(centerX, centerY, 5, centerX, centerY, Math.min(width, height) / 1.5);
      if (isDark) {
        grad.addColorStop(0, "#f5f5f4"); // bright solar center
        grad.addColorStop(0.3, "#a8a29e"); // mid tone
        grad.addColorStop(1, "rgba(20, 20, 19, 0)"); // dark dissipation
      } else {
        grad.addColorStop(0, "#1c1917"); // deep charcoal ink center
        grad.addColorStop(0.3, "#78716c"); // warm stone gray
        grad.addColorStop(1, "rgba(250, 249, 246, 0)"); // light dissipation
      }
      ctx.strokeStyle = grad;

      if (spiralType === "archimedean") {
        // Archimedean Spiral: r = a + b * theta
        // Captures "thought-looping recursive trajectory"
        ctx.beginPath();
        const maxTheta = frequency * Math.PI * 4;
        for (let theta = 0; theta < maxTheta; theta += 0.05) {
          const rotationOffset = isPlaying ? rotationRef.current : 0;
          const r = (15 + (theta * 10)) * (1 + 0.05 * Math.sin(theta * 6 - rotationOffset));
          const currentTheta = theta + rotationOffset * 0.1;
          const x = centerX + r * Math.cos(currentTheta);
          const y = centerY + r * Math.sin(currentTheta);
          
          if (theta === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();

        // Overlay secondary mathematical kinetic axes
        ctx.strokeStyle = isDark ? "rgba(245, 245, 244, 0.15)" : "rgba(28, 25, 23, 0.15)";
        ctx.beginPath();
        ctx.arc(centerX, centerY, 60, 0, Math.PI * 2);
        ctx.arc(centerX, centerY, 120, 0, Math.PI * 2);
        ctx.stroke();

      } else if (spiralType === "oscilloscope") {
        // Zamecznik's kinetic oscilloscope curves (harmonic Lissajous & exposure trails)
        ctx.beginPath();
        const steps = 300;
        const timeOffset = isPlaying ? rotationRef.current * 0.5 : 0;
        
        for (let i = 0; i <= steps; i++) {
          const t = (i / steps) * Math.PI * 2;
          // Lissajous curve formula with rotating variables
          const xFactor = 3;
          const yFactor = 2;
          const x = centerX + Math.cos(t * xFactor + timeOffset) * (width * 0.38);
          const y = centerY + Math.sin(t * yFactor + timeOffset * 1.5) * (height * 0.38);
          
          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();

        // Draw mathematical vector guides
        ctx.strokeStyle = isDark ? "rgba(168, 162, 158, 0.12)" : "rgba(120, 113, 107, 0.12)";
        ctx.beginPath();
        ctx.moveTo(centerX - width * 0.4, centerY);
        ctx.lineTo(centerX + width * 0.4, centerY);
        ctx.moveTo(centerX, centerY - height * 0.4);
        ctx.lineTo(centerX, centerY + height * 0.4);
        ctx.stroke();

      } else {
        // Solarized sine wave: dual-channel intersecting trajectories
        // Emulating exposure curves on photography films
        ctx.beginPath();
        const timeOffset = isPlaying ? rotationRef.current * 0.8 : 0;
        
        // Primary Wave
        for (let x = 0; x < width; x++) {
          const rad = (x / width) * Math.PI * frequency;
          const y = centerY + Math.sin(rad + timeOffset * 0.05) * waveAmplitude;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Secondary phase-shifted Wave (Zamecznik's physical offset)
        ctx.strokeStyle = isDark ? "rgba(245, 245, 244, 0.25)" : "rgba(28, 25, 23, 0.25)";
        ctx.beginPath();
        for (let x = 0; x < width; x++) {
          const rad = (x / width) * Math.PI * frequency;
          const y = centerY + Math.sin(rad - timeOffset * 0.05 + Math.PI / 3) * (waveAmplitude * 0.8);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Increment rotation ref based on speed state
      if (isPlaying) {
        rotationRef.current += speed * 0.01;
      }

      requestRef.current = requestAnimationFrame(draw);
    };

    // Begin looping
    requestRef.current = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [isPlaying, spiralType, speed, frequency, waveAmplitude, lineThickness]);

  const handleReset = () => {
    rotationRef.current = 0;
    setSpeed(15);
    setSpiralFrequency(4);
    setWaveAmplitude(40);
    setLineThickness(1.5);
  };

  return (
    <div className="flex flex-col h-full rounded-2xl border border-stone-200 dark:border-stone-800/80 bg-[#faf9f6]/40 dark:bg-[#141413]/40 p-5 space-y-4 shadow-sm relative overflow-hidden transition-all select-none">
      {/* Visual Header */}
      <div className="flex items-center justify-between border-b border-stone-150 dark:border-stone-800/80 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-stone-700 dark:bg-stone-300 animate-pulse" />
          <div>
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100 leading-none">
              Zamecznik Oscillating Matrix
            </h3>
            <span className="text-[9px] font-mono text-stone-600 dark:text-stone-400 block mt-1 uppercase tracking-tight">
              Kinetic Thought Trajectory Calibrator
            </span>
          </div>
        </div>
        
        <button
          type="button"
          onClick={() => setShowSettings(!showSettings)}
          className={`p-1.5 rounded-lg border transition-all ${
            showSettings
              ? "bg-stone-100 dark:bg-stone-900 text-stone-900 dark:text-stone-100 border-stone-300 dark:border-stone-700"
              : "border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-50 dark:hover:bg-stone-950"
          }`}
          title="Configure Calibrator"
        >
          <Sliders className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Canvas Space */}
      <div className="relative flex-1 min-h-[160px] rounded-xl bg-stone-50/10 dark:bg-stone-950/10 border border-stone-150 dark:border-stone-900/60 overflow-hidden flex items-center justify-center">
        <canvas ref={canvasRef} className="absolute inset-0 block pointer-events-none" />
        
        {/* Abstract typography watermark style, a signature of Wojciech Zamecznik poster design */}
        <div className="absolute top-3 left-4 font-mono font-black text-[32px] tracking-tight leading-none text-stone-700/8 dark:text-stone-300/8 uppercase pointer-events-none">
          Y-BOCS
        </div>
        <div className="absolute bottom-3 right-4 font-mono text-[9px] uppercase tracking-widest text-stone-700/25 dark:text-stone-300/25 pointer-events-none">
          W.Z. FORMULATION 1959
        </div>

        {/* Dynamic active data readouts on canvas */}
        <div className="absolute top-3 right-4 font-mono text-[8px] uppercase tracking-widest text-stone-700/40 dark:text-stone-300/40 flex flex-col items-end pointer-events-none space-y-0.5">
          <span>MODE: {spiralType.replace("_", " ")}</span>
          <span>CYCLE SPEED: {(speed * 1.2).toFixed(1)}HZ</span>
          <span>DAMPING: {calmMode ? "ACTIVE (THERAPEUTIC)" : "NONE"}</span>
        </div>
      </div>

      {/* Settings Panel Drawer */}
      {showSettings && (
        <div className="p-3.5 rounded-xl border border-stone-150 dark:border-stone-800 bg-[#faf9f6]/95 dark:bg-[#141413]/95 space-y-3 font-mono text-[10px] animate-fadeIn transition-all">
          <div className="flex items-center gap-1.5 text-stone-600 dark:text-stone-350 font-bold mb-1 uppercase text-[9px] tracking-wider border-b pb-1 dark:border-stone-800">
            <Info className="w-3 h-3" />
            <span>Mathematical Parameters</span>
          </div>
          
          {/* Path Type */}
          <div className="space-y-1">
            <span className="text-stone-600 dark:text-stone-400 uppercase tracking-tight block">Graph Geometry:</span>
            <div className="grid grid-cols-3 gap-1">
              {[
                { id: "archimedean", name: "SPIRAL" },
                { id: "oscilloscope", name: "KINETIC" },
                { id: "solarized_sine", name: "SINEWAVE" }
              ].map(t => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSpiralType(t.id as any)}
                  className={`py-1 px-1.5 border rounded uppercase text-[9px] transition-all font-bold ${
                    spiralType === t.id
                      ? "bg-stone-900 text-stone-100 border-stone-900 dark:bg-stone-100 dark:text-stone-900 dark:border-stone-100"
                      : "border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-50 dark:hover:bg-stone-900"
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          {/* Calibrator Speed slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-stone-600 dark:text-stone-400 uppercase tracking-tight">
              <span>Calm/Pacing Rate (Hz):</span>
              <span className="font-bold text-stone-900 dark:text-stone-100">{speed}</span>
            </div>
            <input
              type="range"
              min="1"
              max="50"
              value={speed}
              onChange={(e) => setSpeed(parseInt(e.target.value))}
              className="w-full h-1 bg-stone-200 dark:bg-stone-800 rounded-lg appearance-none cursor-pointer accent-stone-700 dark:accent-stone-300"
            />
          </div>

          {/* Density or Amplitude */}
          {spiralType !== "oscilloscope" ? (
            <div className="space-y-1">
              <div className="flex justify-between text-stone-600 dark:text-stone-400 uppercase tracking-tight">
                <span>{spiralType === "archimedean" ? "Spiral Density (Loops)" : "Wave Amplitude (px)"}:</span>
                <span className="font-bold text-stone-900 dark:text-stone-100">
                  {spiralType === "archimedean" ? frequency : waveAmplitude}
                </span>
              </div>
              <input
                type="range"
                min={spiralType === "archimedean" ? "1" : "10"}
                max={spiralType === "archimedean" ? "10" : "100"}
                value={spiralType === "archimedean" ? frequency : waveAmplitude}
                onChange={(e) => {
                  if (spiralType === "archimedean") {
                    setSpiralFrequency(parseInt(e.target.value));
                  } else {
                    setWaveAmplitude(parseInt(e.target.value));
                  }
                }}
                className="w-full h-1 bg-stone-200 dark:bg-stone-800 rounded-lg appearance-none cursor-pointer accent-stone-700 dark:accent-stone-300"
              />
            </div>
          ) : null}

          {/* Line Weight */}
          <div className="space-y-1">
            <div className="flex justify-between text-stone-600 dark:text-stone-400 uppercase tracking-tight">
              <span>Solarized Line Thickness:</span>
              <span className="font-bold text-stone-900 dark:text-stone-100">{lineThickness}px</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="5"
              step="0.5"
              value={lineThickness}
              onChange={(e) => setLineThickness(parseFloat(e.target.value))}
              className="w-full h-1 bg-stone-200 dark:bg-stone-800 rounded-lg appearance-none cursor-pointer accent-stone-700 dark:accent-stone-300"
            />
          </div>
        </div>
      )}

      {/* Main Interactive Controls */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setIsPlaying(!isPlaying)}
          className={`flex-1 py-2 px-3 rounded-xl border flex items-center justify-center gap-1.5 transition-all text-xs font-mono font-bold uppercase tracking-wider ${
            isPlaying
              ? "bg-stone-100 dark:bg-stone-900 hover:bg-stone-150 border-stone-250 dark:border-stone-800 text-stone-700 dark:text-stone-300"
              : "bg-stone-900 hover:bg-stone-800 border-stone-900 text-stone-100 dark:bg-stone-100 dark:hover:bg-stone-200 dark:border-stone-100 dark:text-stone-900"
          }`}
        >
          {isPlaying ? (
            <>
              <Pause className="w-3 h-3 fill-current" />
              <span>Dampen Orbit</span>
            </>
          ) : (
            <>
              <Play className="w-3 h-3 fill-current" />
              <span>Simulate</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="p-2 rounded-xl border border-stone-250 dark:border-stone-800/80 text-stone-600 dark:text-stone-400 hover:bg-stone-100/50 dark:hover:bg-stone-900/50 transition-all"
          title="Reset Parameters"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Clinical Interpretation Footer */}
      <div className="flex items-start gap-2 text-[10px] leading-relaxed transition-colors border-t border-stone-150 dark:border-stone-800/80 pt-3">
        <Eye className="w-3.5 h-3.5 shrink-0 text-stone-600 dark:text-stone-400 mt-0.5" />
        <p className="text-stone-600 dark:text-stone-400 font-mono uppercase tracking-tight">
          Visual formulation inspired by Wojciech Zamecznik's mathematical posters (e.g. 1959 Warsaw Graphic Exhibitions). Use this dynamic matrix as a physical focal point to slow your breathing and pacify repetitive compulsive impulses.
        </p>
      </div>
    </div>
  );
}
