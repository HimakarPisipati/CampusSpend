import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { AccentColorPicker } from "./ui/AccentColorPicker";
import {
  ArrowLeft,
  Wallet,
  Code,
  Heart,
  Target,
  Zap,
  Github,
  Linkedin,
  Mail,
  UserCircle
} from "lucide-react";

interface AboutUsPageProps {
  onNavigate: (page: string) => void;
  userMode?: string;
  onModeChange?: (mode: string) => void;
}

export function AboutUsPage({ onNavigate, userMode = "student", onModeChange }: AboutUsPageProps) {
  const isEmp = userMode === "employee";
  const [isDark, setIsDark] = useState(() => {
    return document.documentElement.classList.contains("dark") ||
      localStorage.getItem("theme") !== "light";
  });

  const toggleMode = (mode: 'student' | 'employee') => {
    if (onModeChange) onModeChange(mode);
  };

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [isDark]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className={`min-h-screen relative bg-[#fafafa] dark:bg-gray-950 transition-colors duration-500 overflow-x-hidden`}>
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200/50 dark:border-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onNavigate("landing")}
                className="hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"
              >
                <ArrowLeft className="w-6 h-6 text-gray-700 dark:text-gray-300" />
              </Button>
              <div
                className="flex items-center gap-2 cursor-pointer"
                onClick={() => onNavigate("landing")}
              >
                <div className={`w-10 h-10 bg-gradient-to-br ${isEmp ? 'from-blue-500 to-cyan-500' : 'from-[var(--accent-from)] to-[var(--accent-to)]'} rounded-xl flex items-center justify-center`}>
                  <Wallet className="w-6 h-6 text-white" />
                </div>
                <span className={`text-xl font-bold bg-gradient-to-r ${isEmp ? 'from-blue-600 to-cyan-600' : 'from-[var(--accent-primary)] to-[var(--accent-hover)]'} bg-clip-text text-transparent`}>
                  {isEmp ? 'CampusSpend Pro' : 'CampusSpend'}
                </span>
              </div>
            </div>

            {/* Mode Toggle Switch */}
            <div className="flex items-center gap-3">
              {!isEmp && <AccentColorPicker align="right" userMode={userMode} />}
              <div className="flex items-center bg-white/50 dark:bg-gray-800/50 backdrop-blur-md rounded-full p-1 border border-gray-200/50 dark:border-gray-700/50 shadow-sm">
                <button
                  onClick={() => toggleMode('student')}
                  className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 ${!isEmp
                    ? 'bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-hover)] text-white shadow-md transform scale-105'
                    : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}
                >
                  Student
                </button>
                <button
                  onClick={() => toggleMode('employee')}
                  className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 ${isEmp
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-md transform scale-105'
                    : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}
                >
                  Professional
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Header */}
      <div className="pt-40 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center relative z-10">
        <div className={`inline-flex items-center gap-2 px-4 py-2 ${isEmp ? 'bg-blue-100 dark:bg-blue-900/40' : 'bg-accent-glow-subtle'} rounded-full mb-8`}>
          <Target className={`w-4 h-4 ${isEmp ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--accent-primary)]'}`} />
          <span className={`text-xs font-bold uppercase tracking-widest ${isEmp ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--accent-primary)]'}`}>Our Mission</span>
        </div>
        <h1 className="text-5xl lg:text-7xl font-extrabold text-gray-900 dark:text-white tracking-tight mb-6">
          About <br />
          <span className={`bg-gradient-to-r ${isEmp ? 'from-blue-600 to-cyan-500' : 'from-[var(--accent-from)] to-[var(--accent-to)]'} bg-clip-text text-transparent`}>
            CampusSpend.
          </span>
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto leading-relaxed">
          Empowering students and professionals to take control of their finances with smart, intuitive, and secure tools.
        </p>
      </div>

      {/* Background Decorative Elements */}
      <div className="fixed inset-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className={`absolute top-0 -left-[10%] w-[50vw] h-[50vw] rounded-full blur-[120px] opacity-10 
          ${isEmp ? 'bg-blue-400' : 'bg-[var(--accent-primary)]'}`}></div>
        <div className={`absolute top-[40%] -right-[10%] w-[60vw] h-[60vw] rounded-full blur-[120px] opacity-10 
          ${isEmp ? 'bg-cyan-400' : 'bg-blue-400'}`}></div>
      </div>

      {/* About Content */}
      <section className="pb-20 relative z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">

          {/* Story Section */}
          <Card className="border border-gray-100 dark:border-gray-800/80 shadow-xl bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-[2.5rem] p-8 md:p-12 overflow-hidden hover:shadow-2xl transition-all duration-300">
            <div className="flex flex-col md:flex-row gap-8 items-center">
              <div className="flex-1 space-y-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${isEmp ? 'from-blue-500 to-cyan-500' : 'from-[var(--accent-from)] to-[var(--accent-to)]'} flex items-center justify-center text-white shadow-lg shrink-0`}>
                    <Heart className="w-6 h-6" />
                  </div>
                  <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Our Story</h2>
                </div>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-lg">
                  CampusSpend was born out of a simple need: managing money as a student shouldn't be a hassle.
                  We realized that traditional financial apps were either too complex or didn't cater to the unique
                  needs of university life. So, we built a solution that makes tracking expenses, setting budgets,
                  and reaching savings goals effortless. As our users grew, so did we, expanding to offer "CampusSpend Pro"
                  to support working professionals in their financial journey.
                </p>
              </div>
            </div>
          </Card>

          {/* Core Values */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border border-gray-100 dark:border-gray-800/50 bg-white/60 dark:bg-gray-900/60 p-8 rounded-3xl hover:bg-white dark:hover:bg-gray-900 transition-colors">
              <div className={`w-12 h-12 rounded-xl bg-${isEmp ? 'blue-100' : 'accent-glow-subtle'} dark:bg-${isEmp ? 'blue-900/30' : 'accent-glow-subtle'} flex items-center justify-center mb-6`}>
                <Zap className={`w-6 h-6 text-${isEmp ? 'blue-600' : '[var(--accent-primary)]'} dark:text-${isEmp ? 'blue-400' : '[var(--accent-primary)]'}`} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">Simplicity First</h3>
              <p className="text-gray-600 dark:text-gray-400">
                Finance can be complicated, but your tools shouldn't be. We focus on clean, intuitive design that gets out of your way.
              </p>
            </Card>

            <Card className="border border-gray-100 dark:border-gray-800/50 bg-white/60 dark:bg-gray-900/60 p-8 rounded-3xl hover:bg-white dark:hover:bg-gray-900 transition-colors">
              <div className={`w-12 h-12 rounded-xl bg-${isEmp ? 'blue-100' : 'accent-glow-subtle'} dark:bg-${isEmp ? 'blue-900/30' : 'accent-glow-subtle'} flex items-center justify-center mb-6`}>
                <Target className={`w-6 h-6 text-${isEmp ? 'blue-600' : '[var(--accent-primary)]'} dark:text-${isEmp ? 'blue-400' : '[var(--accent-primary)]'}`} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">Goal Oriented</h3>
              <p className="text-gray-600 dark:text-gray-400">
                Whether you're saving for textbooks or a new laptop, we help you set achievable milestones and track your progress.
              </p>
            </Card>
          </div>

          {/* Developer Section */}
          <Card className="border border-gray-100 dark:border-gray-800/80 shadow-xl bg-white dark:bg-gray-900 rounded-[2.5rem] p-8 md:p-12 relative overflow-hidden transition-all duration-300 hover:shadow-2xl">
            {/* Background Accent */}
            <div className={`absolute top-0 right-0 w-64 h-64 rounded-full blur-[80px] opacity-10 bg-gradient-to-br ${isEmp ? 'from-blue-500 to-cyan-500' : 'from-[var(--accent-from)] to-[var(--accent-to)]'}`}></div>

            <div className="relative z-10 flex flex-col md:flex-row gap-8 items-center md:items-start">
              <div className="flex-1 text-center md:text-left space-y-4">
                <div>
                  <span className={`text-sm font-bold uppercase tracking-widest ${isEmp ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--accent-primary)]'}`}>Meet the Developer</span>
                  <h3 className="text-3xl font-black text-gray-900 dark:text-white mt-1">Himakar Pisipati</h3>
                  <p className="text-lg text-gray-500 dark:text-gray-400 font-medium">Creator & Lead Developer</p>
                </div>

                <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-base md:text-lg">
                  Driven by a passion for creating impactful software, Himakar built CampusSpend to bridge the gap between financial literacy and practical, everyday money management tools for students and early-career professionals.
                </p>

                <div className="flex items-center justify-center md:justify-start gap-4 pt-2">
                  <a href="https://github.com/HimakarPisipati" target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                    <Github className="w-5 h-5" />
                  </a>
                  <a href="https://www.linkedin.com/in/pisipatihimakar" target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                    <Linkedin className="w-5 h-5" />
                  </a>
                  <a href="mailto:pisipatihimakar@gmail.com" className="p-2.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                    <Mail className="w-5 h-5" />
                  </a>
                </div>
              </div>
            </div>
          </Card>

          {/* Back to Home Button */}
          <div className="pt-8 text-center">
            <Button
              size="lg"
              onClick={() => onNavigate(localStorage.getItem("token") ? "settings" : "landing")}
              className={`bg-gradient-to-r ${isEmp ? 'from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700' : 'from-[var(--accent-primary)] to-[var(--accent-hover)] hover:opacity-90'} text-lg px-8 h-14`}
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back {localStorage.getItem("token") ? "to Settings" : "to Home"}
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 border-t border-gray-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm">
          <p>&copy; 2026 CampusSpend. Made By Himakar. All Rights Reserved.</p>
        </div>
      </footer>
    </div>
  );
}
