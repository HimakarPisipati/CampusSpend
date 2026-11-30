import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { AccentColorPicker } from "./ui/AccentColorPicker";
import {
  ArrowLeft,
  Shield,
  Eye,
  Lock,
  Database,
  UserCheck,
  Mail,
  ChevronDown,
  ChevronUp,
  Wallet,
  Sun,
  Moon,
} from "lucide-react";

interface PrivacyPolicyPageProps {
  onNavigate: (page: string) => void;
  userMode?: string;
  onModeChange?: (mode: string) => void;
}

interface SectionProps {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  isEmp?: boolean;
}

function PolicySection({ icon, title, children, defaultOpen = false, isEmp = false }: SectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm overflow-hidden transition-all duration-300">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-6 text-left hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors"
      >
        <div className="flex items-center gap-4">
          <div className={`w-10 h-10 rounded-xl ${isEmp ? 'bg-blue-100 dark:bg-blue-900/30' : 'bg-accent-glow-subtle'} flex items-center justify-center shrink-0`}>
            {icon}
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
        </div>
        <div className="text-gray-400 dark:text-gray-500 ml-4">
          {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </div>
      </button>
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          isOpen ? "max-h-[2000px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="px-6 pb-6 pt-0 text-gray-600 dark:text-gray-400 leading-relaxed space-y-3 border-t border-gray-100 dark:border-gray-700/50">
          <div className="pt-4">{children}</div>
        </div>
      </div>
    </Card>
  );
}

export function PrivacyPolicyPage({ onNavigate, userMode = "student", onModeChange }: PrivacyPolicyPageProps) {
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
          <Shield className={`w-4 h-4 ${isEmp ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--accent-primary)]'}`} />
          <span className={`text-xs font-bold uppercase tracking-widest ${isEmp ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--accent-primary)]'}`}>Your Privacy Matters</span>
        </div>
        <h1 className="text-5xl lg:text-7xl font-extrabold text-gray-900 dark:text-white tracking-tight mb-6">
          Privacy Policy & Terms.<br/>
          <span className={`bg-gradient-to-r ${isEmp ? 'from-blue-600 to-cyan-500' : 'from-[var(--accent-from)] to-[var(--accent-to)]'} bg-clip-text text-transparent`}>
            Built on Trust.
          </span>
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto leading-relaxed">
          We are committed to protecting your personal information and providing a secure platform. Here are our terms of service and details on how we handle your data.
        </p>
        <p className="text-sm text-gray-400 dark:text-gray-500 mt-6 font-medium">
          Last updated: May 8, 2026
        </p>
      </div>

      {/* Background Decorative Elements */}
      <div className="fixed inset-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className={`absolute top-0 -left-[10%] w-[50vw] h-[50vw] rounded-full blur-[120px] opacity-10 
          ${isEmp ? 'bg-blue-400' : 'bg-[var(--accent-primary)]'}`}></div>
        <div className={`absolute top-[40%] -right-[10%] w-[60vw] h-[60vw] rounded-full blur-[120px] opacity-10 
          ${isEmp ? 'bg-cyan-400' : 'bg-blue-400'}`}></div>
      </div>

      {/* Policy Content */}
      <section className="pb-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          {/* Overview */}
          <PolicySection
            icon={<Eye className={`w-5 h-5 ${isEmp ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--accent-primary)]'}`} />}
            title="1. Overview"
            defaultOpen={true}
            isEmp={isEmp}
          >
            <p>
              CampusSpend ("we", "our", or "us") is a personal finance management application 
              designed for students and working professionals. This document contains our Privacy Policy 
              and Terms of Service, explaining our rules of usage, how we collect, use, disclose, and 
              safeguard your information when you use our web application.
            </p>
            <p>
              By using CampusSpend, you agree to these Terms of Service and the collection and use of information in 
              accordance with this policy. If you do not agree with our policies or terms, please do 
              not use the application.
            </p>
          </PolicySection>

          {/* Information We Collect */}
          <PolicySection
            icon={<Database className={`w-5 h-5 ${isEmp ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--accent-primary)]'}`} />}
            title="2. Information We Collect"
            isEmp={isEmp}
          >
            <p className="font-medium text-gray-800 dark:text-gray-200 mb-2">
              We collect the following types of information:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-2">
              <li>
                <strong>Account Information:</strong> Name, email address, and encrypted password 
                when you register for an account.
              </li>
              <li>
                <strong>Financial Data:</strong> Transaction records (expenses and income), budget 
                categories and limits, savings goals, dues, salary information, and reminders 
                that you voluntarily enter into the application.
              </li>
              <li>
                <strong>Usage Data:</strong> Application preferences such as theme settings and 
                user mode (student/employee).
              </li>
            </ul>
            <p className="mt-3 text-sm bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 p-3 rounded-lg">
              ✅ We do <strong>not</strong> collect browsing history, location data, contacts, 
              or any data from your device beyond what you explicitly provide.
            </p>
          </PolicySection>

          {/* How We Use Your Information */}
          <PolicySection
            icon={<UserCheck className={`w-5 h-5 ${isEmp ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--accent-primary)]'}`} />}
            title="3. How We Use Your Information"
            isEmp={isEmp}
          >
            <p>We use the information we collect to:</p>
            <ul className="list-disc list-inside space-y-2 ml-2 mt-2">
              <li>Provide and maintain the CampusSpend service</li>
              <li>Authenticate your account and manage sessions</li>
              <li>Display your financial data (transactions, budgets, analytics) back to you</li>
              <li>Send email reminders for upcoming bills and payments (if enabled)</li>
              <li>Generate expense reports and analytics</li>
              <li>Improve and optimize the application experience</li>
            </ul>
            <p className="mt-3 text-sm bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 p-3 rounded-lg">
              ℹ️ We <strong>never</strong> sell, rent, or share your financial data with third 
              parties for advertising or marketing purposes.
            </p>
          </PolicySection>

          {/* Data Security */}
          <PolicySection
            icon={<Lock className={`w-5 h-5 ${isEmp ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--accent-primary)]'}`} />}
            title="4. Data Security & Encryption"
            isEmp={isEmp}
          >
            <p>
              We take the security of your data seriously. Here are the measures we implement:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-2 mt-2">
              <li>
                <strong>Encryption at Rest:</strong> Sensitive financial data including 
                transaction categories, notes, budget amounts, and salary details are encrypted 
                using AES-256 encryption before being stored in the database.
              </li>
              <li>
                <strong>Password Hashing:</strong> Your password is never stored in plain text. 
                We use industry-standard bcrypt hashing to protect your credentials.
              </li>
              <li>
                <strong>JWT Authentication:</strong> Secure JSON Web Tokens (JWT) are used for 
                session management, ensuring that only authenticated users can access their data.
              </li>
              <li>
                <strong>HTTPS:</strong> All data transmitted between your browser and our servers 
                is encrypted using TLS/SSL.
              </li>
            </ul>
          </PolicySection>

          {/* AI Data Processing */}
          <PolicySection
            icon={<Shield className={`w-5 h-5 ${isEmp ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--accent-primary)]'}`} />}
            title="5. AI Data Processing"
            isEmp={isEmp}
          >
            <p>
              CampusSpend uses Google Gemini AI for advanced features. Here is how your data is handled:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-2 mt-2">
              <li>
                <strong>Receipt Scanning:</strong> When you upload a receipt, the image is processed 
                using Tesseract.js and Google Gemini AI to extract text and data. This data is only used to pre-fill your transaction form. Please ensure you do not upload receipts containing highly sensitive PII.
              </li>
              <li>
                <strong>Conversational AI:</strong> Chat queries about your expenses are processed 
                by providing necessary transaction context to the AI model to give you accurate advice.
              </li>
              <li>
                <strong>Data Privacy:</strong> We use the Google Gemini API with enterprise-grade 
                security. Your data is processed for the sole purpose of providing these AI features 
                and is never shared with third parties for marketing.
              </li>
              <li className="text-amber-700 dark:text-amber-400 font-medium">
                <strong>Data Usage Disclosure:</strong> Since we utilize the Gemini API, 
                Google may process the data (your receipt text or chat messages) strictly under their API terms of service. You agree not to use the AI features to generate or process illegal content, spam, or misleading information.
              </li>
            </ul>
          </PolicySection>

          {/* Data Retention */}
          <PolicySection
            icon={<Database className={`w-5 h-5 ${isEmp ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--accent-primary)]'}`} />}
            title="5. Data Retention & Deletion"
            isEmp={isEmp}
          >
            <p>
              Your data is retained as long as your account is active. You have full control 
              over your data:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-2 mt-2">
              <li>You can delete individual transactions, budgets, goals, and reminders at any time.</li>
              <li>You can export your data as PDF reports before deletion.</li>
              <li>
                You can permanently delete your account through the Settings page, which will 
                remove all your data from our servers.
              </li>
            </ul>
            <p className="mt-3 text-sm bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 p-3 rounded-lg">
              ⚠️ Account deletion is permanent and cannot be undone. Please export any data 
              you wish to keep before deleting your account.
            </p>
          </PolicySection>

          {/* DPDPA Compliance */}
          <PolicySection
            icon={<Shield className={`w-5 h-5 ${isEmp ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--accent-primary)]'}`} />}
            title="6. India DPDPA (2023) Compliance"
            isEmp={isEmp}
          >
            <p>
              In accordance with the Digital Personal Data Protection Act (DPDPA), 2023 of India, we affirm the following:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-2 mt-2">
              <li><strong>Notice & Consent:</strong> We only collect data that is strictly necessary for providing the CampusSpend service. By signing up, you provide explicit consent for data collection as outlined in this policy.</li>
              <li><strong>Right to Access & Correction:</strong> You have the right to access and update your personal data at any time via your account settings.</li>
              <li><strong>Right to Erasure:</strong> You can completely erase your data by deleting your account.</li>
              <li><strong>Data Fiduciary:</strong> CampusSpend acts as the Data Fiduciary. We do not sell your personal data to any third party.</li>
            </ul>
          </PolicySection>

          {/* Cookies & Local Storage */}
          <PolicySection
            icon={<Eye className={`w-5 h-5 ${isEmp ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--accent-primary)]'}`} />}
            title="7. Cookies & Local Storage"
            isEmp={isEmp}
          >
            <p>CampusSpend uses browser local storage for:</p>
            <ul className="list-disc list-inside space-y-2 ml-2 mt-2">
              <li><strong>Authentication Token:</strong> To keep you logged in during your session</li>
              <li><strong>Theme Preference:</strong> To remember your light/dark mode choice</li>
              <li><strong>User Mode:</strong> To remember your student/employee mode selection</li>
            </ul>
            <p className="mt-3">
              We do not use third-party tracking cookies or analytics services that collect 
              personal information.
            </p>
          </PolicySection>

          {/* Email Communications */}
          <PolicySection
            icon={<Mail className={`w-5 h-5 ${isEmp ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--accent-primary)]'}`} />}
            title="8. Email Communications"
            isEmp={isEmp}
          >
            <p>We may send you emails for:</p>
            <ul className="list-disc list-inside space-y-2 ml-2 mt-2">
              <li><strong>Account Verification:</strong> OTP codes during signup</li>
              <li><strong>Password Reset:</strong> If you request a password recovery</li>
              <li><strong>Payment Reminders:</strong> Notifications for upcoming bills and dues you've set</li>
            </ul>
            <p className="mt-3">
              You can disable reminder emails by deleting or modifying your reminders in the 
              application. We will never send unsolicited marketing emails.
            </p>
          </PolicySection>

          {/* Children's Privacy */}
          <PolicySection
            icon={<Shield className={`w-5 h-5 ${isEmp ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--accent-primary)]'}`} />}
            title="9. Children's Privacy"
            isEmp={isEmp}
          >
            <p>
              CampusSpend is designed for students aged 13 and above. We do not knowingly collect 
              personal information from children under 13. If you believe a child under 13 has 
              provided us with personal information, please contact us so we can delete it.
            </p>
          </PolicySection>

          {/* Changes to This Policy */}
          <PolicySection
            icon={<Eye className={`w-5 h-5 ${isEmp ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--accent-primary)]'}`} />}
            title="10. Terms of Service & Acceptable Use"
            isEmp={isEmp}
          >
            <p>
              By using CampusSpend, you agree to the following terms of acceptable use:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-2 mt-2">
              <li><strong>Lawful Use:</strong> You will not use the service for any illegal or unauthorized purpose.</li>
              <li><strong>Account Responsibility:</strong> You are responsible for maintaining the security of your account and password. We cannot and will not be liable for any loss or damage from your failure to comply with this security obligation.</li>
              <li><strong>Fair Usage:</strong> You will not attempt to hack, destabilize, or abuse the API limits of the application or its third-party services (such as Google Gemini).</li>
              <li><strong>Termination:</strong> We reserve the right to modify or terminate the CampusSpend service or your account for any reason, without notice at any time, especially in cases of abuse or terms violation.</li>
            </ul>
          </PolicySection>

          {/* Changes to This Policy */}
          <PolicySection
            icon={<Eye className={`w-5 h-5 ${isEmp ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--accent-primary)]'}`} />}
            title="11. Changes to This Policy"
            isEmp={isEmp}
          >
            <p>
              We may update this Privacy Policy from time to time. We will notify you of any 
              changes by updating the "Last updated" date at the top of this page. You are 
              advised to review this Privacy Policy periodically for any changes.
            </p>
          </PolicySection>
          {/* Standalone Contact Card (Replacing Collapsible Accordion Type) */}
          <Card className="border border-gray-100 dark:border-gray-800/80 shadow-xl bg-white dark:bg-gray-900 rounded-[2.5rem] p-8 md:p-10 relative overflow-hidden mt-12 transition-all duration-300 hover:shadow-2xl">
            {/* Background Accent */}
            <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-[60px] opacity-10 bg-gradient-to-br ${isEmp ? 'from-blue-500 to-cyan-500' : 'from-[var(--accent-from)] to-[var(--accent-to)]'}`}></div>
            
            <div className="flex flex-col md:flex-row gap-8 items-start md:items-center justify-between relative z-10">
              <div className="space-y-4 max-w-xl">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${isEmp ? 'from-blue-500 to-cyan-500' : 'from-[var(--accent-from)] to-[var(--accent-to)]'} flex items-center justify-center text-white shadow-lg`}>
                    <Mail className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-xs font-black uppercase tracking-widest text-gray-400 dark:text-gray-500">Need Assistance?</span>
                    <h3 className="text-2xl font-black text-gray-900 dark:text-white mt-0.5">Contact Support</h3>
                  </div>
                </div>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-sm md:text-base">
                  If you have any questions about this Privacy Policy, your data practices, or your rights, please don't hesitate to reach out. We are here to help!
                </p>
                <div className="pt-2">
                  <p className="font-bold text-gray-900 dark:text-white text-base">Himakar Pisipati</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Developer & Creator of CampusSpend</p>
                </div>
              </div>
              
              <div className="w-full md:w-auto shrink-0">
                <a 
                  href="mailto:campusspend@gmail.com"
                  className={`inline-flex items-center justify-center w-full md:w-auto h-14 px-8 rounded-2xl bg-gradient-to-r ${isEmp ? 'from-blue-600 to-cyan-600 hover:scale-105' : 'from-[var(--accent-primary)] to-[var(--accent-hover)] hover:scale-105'} text-white font-black text-sm shadow-xl transition-all duration-300`}
                >
                  Send an Email
                  <Mail className="w-5 h-5 ml-2.5" />
                </a>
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
