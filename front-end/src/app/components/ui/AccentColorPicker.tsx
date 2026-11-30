import React, { useState, useRef, useEffect } from "react";
import { Palette, Check } from "lucide-react";
import { useAccent } from "../../../context/AccentContext";

interface AccentColorPickerProps {
  align?: "left" | "right" | "center";
  className?: string;
  userMode?: string;
}

export function AccentColorPicker({ align = "right", className = "", userMode }: AccentColorPickerProps) {
  const { accent, setAccent, currentTheme, palettes, isEmployee: contextIsEmployee } = useAccent();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const isEmp = userMode ? userMode === "employee" : contextIsEmployee;

  // Auto-close dropdown if open when switching to Employee mode
  useEffect(() => {
    if (isEmp && isOpen) {
      setIsOpen(false);
    }
  }, [isEmp, isOpen]);

  // If in employee mode, completely hide and remove Accent Color Picker from DOM
  if (isEmp) {
    return null;
  }

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleSelectAccent = (id: typeof accent) => {
    setAccent(id);
    setIsOpen(false);
  };

  const alignClass =
    align === "right"
      ? "right-0 origin-top-right"
      : align === "left"
        ? "left-0 origin-top-left"
        : "left-1/2 -translate-x-1/2 origin-top";

  return (
    <div className={`relative inline-block ${className}`} ref={containerRef}>
      {/* Trigger: Compact pill button with palette icon & active color dot */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Change accent color"
        aria-expanded={isOpen}
        title={`Accent Color: ${currentTheme.name}`}
        className="flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all border border-gray-200/80 dark:border-gray-700/80 shadow-xs focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/50 active:scale-95 cursor-pointer"
      >
        <Palette className="w-4 h-4 text-gray-600 dark:text-gray-300" />
        <span
          className="w-3 h-3 rounded-full shrink-0 shadow-xs ring-1 ring-black/10 dark:ring-white/20 transition-transform duration-200"
          style={{
            backgroundColor: currentTheme.primary,
            boxShadow: `0 0 8px ${currentTheme.glow}`,
          }}
        />
      </button>

      {/* Popover Card */}
      {isOpen && (
        <div
          className={`absolute top-full mt-2.5 z-50 w-72 h-auto max-h-[380px] overflow-y-auto rounded-2xl bg-gray-900/95 dark:bg-gray-950/95 backdrop-blur-xl border border-gray-800/90 shadow-2xl p-3.5 text-white animate-in fade-in-0 zoom-in-95 duration-150 custom-scrollbar ${alignClass}`}
          role="dialog"
          aria-label="Select accent theme"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-gray-800/80">
            <span className="text-[11px] font-semibold tracking-wider text-gray-400 uppercase">
              ACCENT COLOR
            </span>
            <span
              className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-gray-800 text-gray-300"
            >
              {currentTheme.name}
            </span>
          </div>

          {/* Grid: 3 columns x 2 rows cleanly laid out without truncation */}
          <div className="grid grid-cols-3 gap-2 p-1">
            {palettes.map((p) => {
              const isActive = p.id === accent;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectAccent(p.id)}
                  title={p.name}
                  className={`group flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-200 cursor-pointer ${isActive
                      ? "bg-gray-800/90 shadow-md ring-2 ring-[var(--accent-primary)] border-transparent"
                      : "bg-gray-800/40 hover:bg-gray-800 hover:scale-105 border border-gray-800/60"
                    }`}
                >
                  {/* Color Circle with Checkmark on active */}
                  <div
                    className="relative w-8 h-8 rounded-full flex items-center justify-center shadow-md transition-transform duration-200 group-hover:scale-110"
                    style={{
                      backgroundColor: p.primary,
                      boxShadow: isActive ? `0 0 12px ${p.glow}` : "none",
                    }}
                  >
                    {isActive && (
                      <Check className="w-4 h-4 text-white stroke-[3] drop-shadow-sm animate-in zoom-in-50 duration-150" />
                    )}
                  </div>
                  {/* Preset Name */}
                  <span
                    className={`mt-1.5 text-xs font-medium transition-colors ${isActive ? "text-white font-semibold" : "text-gray-400 group-hover:text-gray-200"
                      }`}
                  >
                    {p.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
