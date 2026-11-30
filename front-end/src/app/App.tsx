import { useEffect, useState } from "react";
import { LandingPage } from "./components/LandingPage";
import { LoginPage } from "./components/LoginPage";
import { SignupPage } from "./components/SignupPage";
import { Dashboard } from "./components/Dashboard";
import { TransactionsPage } from "./components/TransactionsPage";
import { BudgetsPage } from "./components/BudgetsPage";
import { SavingsPage } from "./components/SavingsPage";
import { AnalyticsPage } from "./components/AnalyticsPage";
import { SettingsPage } from "./components/SettingsPage";
import { ForgotPasswordPage } from "./components/ForgotPasswordPage";
import { DuesPage } from "./components/DuesPage";
import { SalaryPage } from "./components/SalaryPage";
import { RemindersPage } from "./components/RemindersPage";
import { PrivacyPolicyPage } from "./components/PrivacyPolicyPage";
import { HelpCenterPage } from "./components/HelpCenterPage";
import { ContactUsPage } from "./components/ContactUsPage";
import { MobileAppPage } from "./components/MobileAppPage";
import { FeaturesPage } from "./components/FeaturesPage";
import { BlogPage } from "./components/BlogPage";
import { ArticlePage } from "./components/ArticlePage";
import { ChangelogPage } from "./components/ChangelogPage";
import { RoadmapPage } from "./components/RoadmapPage";
import { SecurityPage } from "./components/SecurityPage";
import { ChatPage } from "./components/ChatPage";
import { AdminPage } from "./components/AdminPage";
import { AnnouncementsPage } from "./components/AnnouncementsPage";
import { AboutUsPage } from "./components/AboutUsPage";
import { login } from "../api/services";
import { useAccent } from "../context/AccentContext";
import { useAppData } from "../context/AppDataContext";
import { AppPreloader } from "./components/ui/AppPreloader";

export default function App() {
  const token = localStorage.getItem("token");
  const { setIsEmployee } = useAccent();
  const { isHydrated, isPreloading, preloadAllData } = useAppData();

  const [currentPage, setCurrentPage] = useState<string>(() => {
    if (!token) return "landing";
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      return user.role === "admin" ? "admin" : "dashboard";
    } catch (e) {
      console.error("Error parsing user from localStorage:", e);
      return "landing";
    }
  });

  // ✅ User Mode: student or employee
  const [userMode, setUserMode] = useState<"student" | "employee">("student");
  const [selectedArticle, setSelectedArticle] = useState<any>(null);

  const handleNavigate = (page: string, data?: any) => {
    if (data && page === 'article') {
      setSelectedArticle(data);
    }
    
    if (page === "demo-login") {
      handleDemoLogin();
      return;
    }
    
    if (page === "login" && localStorage.getItem("token")) {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      setCurrentPage(user.role === "admin" ? "admin" : "dashboard");
      return;
    }

    // 🛑 Admin Restriction
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      if (user.role === "admin" && page === "dashboard") {
        setCurrentPage("admin");
        return;
      }
    } catch (e) {
      console.error("Error parsing user in navigation:", e);
    }

    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  // ✅ Dynamic tab title and accent mode sync based on mode
  useEffect(() => {
    const isEmployee = userMode === "employee";
    document.title = isEmployee ? "CampusSpend Pro" : "CampusSpend";
    setIsEmployee(isEmployee);
  }, [userMode, setIsEmployee]);

  const protectedPages = [
    "dashboard",
    "transactions",
    "budgets",
    "savings",
    "dues",
    "salary",
    "analytics",
    "settings",
    "reminders",
    "chat",
    "admin",
  ];

  const handleDemoLogin = async () => {
    localStorage.setItem("token", "demo-token");
    localStorage.setItem("isDemo", "true");
    localStorage.setItem("userMode", userMode);
    localStorage.setItem("user", JSON.stringify({
      _id: "demo-user-id",
      name: "Demo User",
      email: "demo@campusspend.com",
      userMode: userMode,
      budgetModel: 'old',
    }));

    setUserMode(userMode);
    setCurrentPage("dashboard");
    window.scrollTo(0, 0);
  };


  const handleModeChange = (mode: string) => {
    setUserMode(mode);
    localStorage.setItem("userMode", mode);
  };

  // 🔐 PROTECTION LOGIC
  useEffect(() => {
    // Check fresh token from storage
    const currentToken = localStorage.getItem("token");

    // If on a protected page AND no token, kick to login
    if (protectedPages.includes(currentPage) && !currentToken) {
      setCurrentPage("login");
    }
  }, [currentPage]);

  // Sync userMode from localStorage on login
  useEffect(() => {
    const storedMode = localStorage.getItem("userMode");
    if (storedMode && storedMode !== userMode) {
      setUserMode(storedMode);
    }
  }, [currentPage]);

  // Preload app financial data when navigating to any protected route
  useEffect(() => {
    const currentToken = localStorage.getItem("token");
    if (protectedPages.includes(currentPage) && currentToken && !isHydrated) {
      preloadAllData();
    }
  }, [currentPage, isHydrated, preloadAllData]);

  // Public pages
  if (currentPage === "landing") {
    return <LandingPage onNavigate={handleNavigate} userMode={userMode} onModeChange={handleModeChange} />;
  }

  // ✅ Make sure your LoginPage calls onNavigate('dashboard') upon success
  if (currentPage === "login") {
    return <LoginPage onNavigate={handleNavigate} userMode={userMode} />;
  }

  if (currentPage === "signup") {
    return <SignupPage onNavigate={handleNavigate} userMode={userMode} />;
  }

  if (currentPage === "forgot-password") {
    return <ForgotPasswordPage onNavigate={handleNavigate} userMode={userMode} />;
  }

  if (currentPage === "privacy-policy") {
    return <PrivacyPolicyPage onNavigate={handleNavigate} userMode={userMode} onModeChange={handleModeChange} />;
  }

  if (currentPage === "about") {
    return <AboutUsPage onNavigate={handleNavigate} userMode={userMode} onModeChange={handleModeChange} />;
  }

  if (currentPage === "help-center") {
    return <HelpCenterPage onNavigate={handleNavigate} userMode={userMode} onModeChange={handleModeChange} />;
  }

  if (currentPage === "contact-us") {
    return <ContactUsPage onNavigate={handleNavigate} userMode={userMode} />;
  }

  if (currentPage === "mobile-app") {
    return <MobileAppPage onNavigate={handleNavigate} userMode={userMode} />;
  }

  if (currentPage === "features") {
    return <FeaturesPage onNavigate={handleNavigate} userMode={userMode} onModeChange={handleModeChange} />;
  }

  if (currentPage === "blog") {
    return <BlogPage onNavigate={handleNavigate} userMode={userMode} />;
  }

  if (currentPage === "article" && selectedArticle) {
    return <ArticlePage article={selectedArticle} onNavigate={handleNavigate} userMode={userMode} />;
  }

  if (currentPage === "changelog") {
    return <ChangelogPage onNavigate={handleNavigate} userMode={userMode} />;
  }

  if (currentPage === "roadmap") {
    return <RoadmapPage onNavigate={handleNavigate} userMode={userMode} />;
  }

  if (currentPage === "security") {
    return <SecurityPage onNavigate={handleNavigate} userMode={userMode} />;
  }

  if (currentPage === "announcements") {
    return <AnnouncementsPage onNavigate={handleNavigate} userMode={userMode} />;
  }

  // Protected pages layout
  return (
    <>
      <AppPreloader />
      <Dashboard onNavigate={handleNavigate} currentPage={currentPage} userMode={userMode}>
        {/* The Dashboard component handles the "Home" view internally when 
          currentPage === 'dashboard', so we don't need a child component here.
        */}
        {currentPage === "transactions" && <TransactionsPage userMode={userMode} />}
        {currentPage === "budgets" && <BudgetsPage userMode={userMode} />}
        {currentPage === "savings" && <SavingsPage userMode={userMode} />}
        {currentPage === "dues" && <DuesPage userMode={userMode} />}
        {currentPage === "salary" && <SalaryPage />}
        {currentPage === "analytics" && <AnalyticsPage userMode={userMode} />}
        {currentPage === "settings" && <SettingsPage onNavigate={handleNavigate} userMode={userMode} onModeChange={handleModeChange} />}
        {currentPage === "reminders" && <RemindersPage userMode={userMode} />}
        {currentPage === "chat" && <ChatPage />}
        {currentPage === "admin" && <AdminPage />}
      </Dashboard>
    </>
  );
}