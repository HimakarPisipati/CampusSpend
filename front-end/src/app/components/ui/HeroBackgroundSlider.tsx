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
  // Modern Tech Office / Architecture
  "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1920&q=80",
  // Glass Skyscrapers & Financial District
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1920&q=80",
  // Executive Desk / Workstation
  "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1920&q=80",
  // Collaborative Boardroom / Team Space
  "https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=1920&q=80",
];

export function HeroBackgroundSlider({ mode = "student", className = "" }: HeroBackgroundSliderProps) {
  const isEmp = mode === "employee";
  const images = isEmp ? EMPLOYEE_IMAGES : STUDENT_IMAGES;
  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto-rotate every 6.5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 6500);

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
            className={`absolute inset-0 transition-opacity duration-1200 ease-in-out ${
              isActive
                ? isEmp
                  ? "opacity-50 dark:opacity-60"
                  : "opacity-45 dark:opacity-55"
                : "opacity-0"
            }`}
          >
            <img
              src={src}
              alt=""
              loading="eager"
              className={`w-full h-full object-cover filter contrast-110 saturate-105 transform transition-transform duration-[6500ms] ease-out motion-reduce:transform-none ${
                isActive ? "scale-105" : "scale-100"
              }`}
            />
          </div>
        );
      })}

      {/* Dimming gradient layers ensuring top-tier text readability and contrast in both themes */}
      {/* Light theme scrim: gentle ambient gradient that lets details shine through with crisp text */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/30 via-white/60 to-white pointer-events-none dark:hidden" />

      {/* Dark theme scrim: refined radial & linear gradient for clear visibility and smooth edges */}
      <div className="absolute inset-0 hidden dark:block bg-gradient-to-b from-[#0b0f17]/40 via-[#0b0f17]/70 to-[#0b0f17] pointer-events-none" />
      <div className="absolute inset-0 hidden dark:block bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-[#0b0f17]/60 to-[#0b0f17] pointer-events-none" />
    </div>
  );
}
