import React, { useState, useEffect } from "react";

interface HeroBackgroundSliderProps {
  mode?: "student" | "employee";
  className?: string;
}

// Curated high-resolution Unsplash images optimized for atmospheric hero backdrops
const STUDENT_IMAGES = [
  // Modern university library & study desks
  "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1920&q=80",
  // Campus courtyard & students
  "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1920&q=80",
  // Modern study space with laptops & books
  "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1920&q=80",
  // Historic university hall & architecture
  "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1920&q=80",
];

const EMPLOYEE_IMAGES = [
  // High-rise city financial architecture
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1920&q=80",
  // Sleek collaborative corporate workspace
  "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1920&q=80",
  // Executive financial meeting room
  "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1920&q=80",
  // Tech office overlooking evening skyline
  "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1920&q=80",
];

export function HeroBackgroundSlider({ mode = "student", className = "" }: HeroBackgroundSliderProps) {
  const images = mode === "employee" ? EMPLOYEE_IMAGES : STUDENT_IMAGES;
  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto-rotate every 7 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 7000);

    return () => clearInterval(timer);
  }, [images.length]);

  // Reset to first slide on mode switch
  useEffect(() => {
    setCurrentIndex(0);
  }, [mode]);

  return (
    <div
      className={`absolute inset-0 -z-10 overflow-hidden pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      {/* Stacked background images with Ken Burns zoom & crossfade */}
      {images.map((src, index) => {
        const isActive = index === currentIndex;
        return (
          <div
            key={src}
            className={`absolute inset-0 transition-opacity duration-1500 ease-in-out ${
              isActive ? "opacity-25 dark:opacity-20" : "opacity-0"
            }`}
          >
            <img
              src={src}
              alt=""
              loading="eager"
              className={`w-full h-full object-cover filter blur-[1.5px] transform transition-transform duration-[7000ms] ease-out motion-reduce:transform-none ${
                isActive ? "scale-105" : "scale-100"
              }`}
            />
          </div>
        );
      })}

      {/* Dimming gradient layers ensuring top-tier text readability and contrast in both themes */}
      {/* Light theme scrim: softly darkens and smooths contrast */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/75 via-white/85 to-white dark:hidden" />

      {/* Dark theme scrim: dark atmospheric radial & linear blend into background */}
      <div className="absolute inset-0 hidden dark:block bg-gradient-to-b from-slate-950/75 via-slate-950/90 to-slate-950" />
      <div className="absolute inset-0 hidden dark:block bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-slate-950/60 to-slate-950/95" />
    </div>
  );
}
