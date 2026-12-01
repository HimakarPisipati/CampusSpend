import React, { useEffect, useState } from "react";
import { Wallet, Sparkles, Shield } from "lucide-react";
import { useAppData } from "../../../context/AppDataContext";
import { useAccent } from "../../../context/AccentContext";

interface AppPreloaderProps {
  forceShow?: boolean;
}

export function AppPreloader({ forceShow = false }: AppPreloaderProps) {
  const { isPreloading, loadingProgress, loadingStatus } = useAppData();
  const { isEmployee } = useAccent();

  // Strictly initialize visual progress at 0 and interpolate smoothly
  const [displayProgress, setDisplayProgress] = useState<number>(0);
  const [isVisible, setIsVisible] = useState<boolean>(false);

  useEffect(() => {
    if (isPreloading || forceShow) {
      setIsVisible(true);
    }
  }, [isPreloading, forceShow]);

  // Reset displayProgress back to 0 whenever a new preloading cycle begins
  useEffect(() => {
    if (loadingProgress === 0 && isPreloading) {
      setDisplayProgress(0);
    }
  }, [loadingProgress, isPreloading]);

  // Smooth micro-stepper interpolating displayProgress -> loadingProgress
  useEffect(() => {
    if (!isVisible) return;

    const target = forceShow ? 100 : loadingProgress;
    if (displayProgress >= target) return;

    const interval = setInterval(() => {
      setDisplayProgress((prev) => {
        if (prev < target) {
          return Math.min(prev + 2, target);
        }
        return prev;
      });
    }, 20);

    return () => clearInterval(interval);
  }, [loadingProgress, displayProgress, isVisible, forceShow]);

  // Fade out smoothly only after visual progress reaches 100% and preloading finishes
  useEffect(() => {
    if (!isPreloading && !forceShow && displayProgress >= 100 && isVisible) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        setDisplayProgress(0);
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [isPreloading, forceShow, displayProgress, isVisible]);

  if (!isVisible && !isPreloading && !forceShow) {
    return null;
  }

  const brandTitle = isEmployee ? "CampusSpend Pro" : "CampusSpend";
  const brandSubtitle = isEmployee
    ? "Enterprise Financial Suite & Expense Intelligence"
    : "Smart Student Budgeting & Expense Tracking";

  // Gradient accent depending on mode
  const progressGradient = isEmployee
    ? "from-blue-600 via-cyan-500 to-teal-400"
    : "from-[var(--accent-primary)] via-cyan-400 to-[var(--accent-hover)]";

  const glowColor = isEmployee
    ? "rgba(59, 130, 246, 0.25)"
    : "rgba(99, 102, 241, 0.25)";

  const fadingOut = !isPreloading && !forceShow && displayProgress >= 100;

  return (
    <div
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#0b0f17] text-white select-none transition-opacity duration-500 ${fadingOut ? "opacity-0 pointer-events-none" : "opacity-100 pointer-events-auto"
        }`}
    >
      {/* Background ambient lighting */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full blur-[120px] pointer-events-none"
        style={{ background: glowColor }}
      />
      <div className="absolute inset-0 bg-radial from-slate-900/40 via-transparent to-[#0b0f17] pointer-events-none" />

      {/* Center card / branding container */}
      <div className="relative z-10 flex flex-col items-center max-w-sm w-full px-6 text-center">
        {/* Animated Glowing Logo */}
        <div className="relative mb-6">
          <div
            className={`w-20 h-20 rounded-2xl flex items-center justify-center shadow-2xl relative transition-transform duration-700 ${isEmployee
                ? "bg-gradient-to-tr from-blue-600 to-cyan-500 shadow-blue-500/20"
                : "bg-gradient-to-tr from-[var(--accent-from)] to-[var(--accent-to)] shadow-indigo-500/20"
              }`}
          >
            <Wallet className="w-10 h-10 text-white animate-pulse" />
            <div className="absolute -top-1.5 -right-1.5 p-1 bg-white dark:bg-slate-900 rounded-full shadow-md text-amber-400">
              <Sparkles className="w-4 h-4 animate-spin" style={{ animationDuration: "6s" }} />
            </div>
          </div>

          {/* Pulse ring */}
          <div
            className="absolute inset-0 rounded-2xl border-2 border-white/20 animate-ping pointer-events-none opacity-40"
            style={{ animationDuration: "2.5s" }}
          />
        </div>

        {/* Brand Name */}
        <h1 className="text-2xl font-bold tracking-tight text-white mb-1.5 flex items-center gap-2 justify-center">
          {brandTitle}
          {isEmployee && (
            <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30">
              PRO
            </span>
          )}
        </h1>
        <p className="text-xs text-slate-400 mb-8 max-w-[280px]">
          {brandSubtitle}
        </p>

        {/* Progress bar container */}
        <div className="w-full bg-slate-800/80 p-1 rounded-full border border-slate-700/60 shadow-inner mb-3">
          <div
            className={`h-2.5 rounded-full bg-gradient-to-r ${progressGradient} transition-all duration-150 ease-out shadow-lg`}
            style={{ width: `${Math.min(100, Math.max(0, displayProgress))}%` }}
          />
        </div>

        {/* Status text & Percentage */}
        <div className="w-full flex items-center justify-between text-xs px-1 text-slate-400 font-mono">
          <span className="truncate max-w-[200px] text-left text-slate-300 font-sans text-xs">
            {displayProgress >= 100 ? "Ready!" : loadingStatus}
          </span>
          <span className="font-semibold text-white/90">
            {displayProgress}%
          </span>
        </div>

        {/* Micro security assurance badge */}
        <div className="mt-8 flex items-center gap-1.5 text-[11px] text-slate-500">
          <Shield className="w-3.5 h-3.5 text-emerald-400" />
          <span>Encrypted financial session</span>
        </div>
      </div>
    </div>
  );
}
