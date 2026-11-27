import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import {
  ArrowLeft,
  HelpCircle,
  Search,
  Book,
  MessageSquare,
  Mail,
  ChevronDown,
  ChevronUp,
  Wallet,
  Sun,
  Moon,
  Zap,
  Shield,
  Clock,
  User,
  Sparkles,
  Lock,
  PlusCircle,
  FileText,
  Briefcase,
  Bot,
  X,
} from "lucide-react";
import { Input } from "./ui/input";

interface HelpCenterPageProps {
  onNavigate: (page: string) => void;
  userMode?: string;
  onModeChange?: (mode: string) => void;
}

interface FAQProps {
  question: string;
  answer: string;
}

function FAQItem({ question, answer }: FAQProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Card className="border-0 shadow-md bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm overflow-hidden transition-all duration-300">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-5 text-left hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors"
      >
        <h3 className="text-base font-semibold text-gray-900 dark:text-white pr-4">{question}</h3>
        <div className="text-gray-400 dark:text-gray-500 shrink-0">
          {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </div>
      </button>
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          isOpen ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="px-5 pb-5 pt-0 text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-700/50">
          <div className="pt-4">{answer}</div>
        </div>
      </div>
    </Card>
  );
}

export function HelpCenterPage({ onNavigate, userMode = "student", onModeChange }: HelpCenterPageProps) {
  const isEmp = userMode === "employee";
  const [isDark, setIsDark] = useState(() => {
    return document.documentElement.classList.contains("dark") ||
      localStorage.getItem("theme") !== "light";
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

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

  const faqs = [
    {
      question: "Is CampusSpend free to use?",
      answer: "Yes, CampusSpend is completely free for students and professionals. All our core features including budget tracking, salary management, and PDF reports are available without any cost.",
      category: "Getting Started"
    },
    {
      question: "How do I switch between Student and Employee mode?",
      answer: "You can switch modes from your Profile or Settings page. Go to Settings > Preferences and select your preferred mode. This will update your dashboard to show tools relevant to your profile.",
      category: "Getting Started"
    },
    {
      question: "Is my financial data secure?",
      answer: "Absolutely. We use AES-256 encryption to store your sensitive financial information and industry-standard security protocols for all data transmissions. We never share your personal data with third parties.",
      category: "Account & Security"
    },
    {
      question: "How can I export my expense reports?",
      answer: "You can export reports from the Transactions or Analytics pages. Look for the 'Export PDF' button. You can filter by date range or category before exporting.",
      category: "Pro Features"
    },
    {
      question: "Can I use CampusSpend on my mobile phone?",
      answer: "Yes! CampusSpend is a Progressive Web App (PWA), meaning you can use it on your phone's browser, and it will behave just like a native app. You can even 'Add to Home Screen' for easier access.",
      category: "Getting Started"
    },
    {
      question: "How do I perform an Account Deletion?",
      answer: "To request an Account Deletion, go to Profile > Settings > Security and select 'Delete Account'. Please note that this action is permanent and will remove all your transaction history and budget data. You can also contact support if you need help with deleting your account.",
      category: "Account & Security"
    },
    {
      question: "How do I set up a budget?",
      answer: "Navigate to the 'Budgets' page from your dashboard. Click on 'Create Budget', select a category (like Food, Rent, or Entertainment), and set your monthly limit. We'll track your expenses against this limit automatically.",
      category: "Getting Started"
    },
    {
      question: "What is the Salary Tracker?",
      answer: "The Salary Tracker is a Pro feature that allows you to log your monthly income, track tax deductions, and see your net take-home pay over time. It helps you understand your true spending capacity.",
      category: "Pro Features"
    },
    {
      question: "How do bill reminders work?",
      answer: "In the 'Reminders' section, you can add upcoming bills like electricity, internet, or rent. Set the due date and amount. We'll send you a notification and highlight these in your dashboard so you never miss a payment.",
      category: "Reminders & Dues"
    },
    {
      question: "Can I track shared expenses with roommates?",
      answer: "While we don't have a direct 'Splitwise' integration yet, you can tag expenses as 'Shared' and use the notes section to track who owes what. We are working on a dedicated Group Spending feature!",
      category: "Pro Features"
    },
    {
      question: "How do I reset my password?",
      answer: "If you're logged in, go to Settings > Security > Change Password. If you've forgotten your password, click 'Forgot Password' on the login screen, and we'll email you a reset link.",
      category: "Account & Security"
    },
    {
      question: "How do I manage EMIs and Loans?",
      answer: "Go to the 'Dues & EMIs' section. You can add your loan details, interest rates, and monthly installments. The app will calculate your remaining balance and show you your debt-to-income ratio.",
      category: "Reminders & Dues"
    },
    {
      question: "How does the AI Receipt Scanner work?",
      answer: "In the 'Transactions' page, click the 'Scan Receipt' button. Upload or take a photo of your bill. Our Google Gemini-powered AI will automatically extract the amount, merchant, date, and items to pre-fill the form for you.",
      category: "AI & Smart Features"
    },
    {
      question: "What can I ask CampusSense?",
      answer: "You can ask CampusSense natural language questions like 'How much did I spend on Zomato this month?' or 'Can I afford a 20,000 INR phone next month?'. It analyzes your real-time transaction and budget data to give you personalized financial advice.",
      category: "AI & Smart Features"
    },
    {
      question: "How does Smart Categorization work?",
      answer: "As you type a description in the 'Add Transaction' modal (e.g., 'Uber ride'), the AI automatically detects the context and selects the most appropriate category (e.g., 'Transport') for you, saving you extra clicks.",
      category: "AI & Smart Features"
    }
  ];

  const categories = [
    {
      icon: <Wallet className="w-6 h-6 text-[var(--accent-primary)]" />,
      title: "Getting Started",
      description: "Learn the basics of tracking your expenses and setting up budgets.",
      count: faqs.filter(f => f.category === "Getting Started").length
    },
    {
      icon: <Shield className="w-6 h-6 text-blue-600" />,
      title: "Account & Security",
      description: "Manage your profile, change passwords, Account Deletion, and understand data security.",
      count: faqs.filter(f => f.category === "Account & Security").length
    },
    {
      icon: <Zap className="w-6 h-6 text-orange-600" />,
      title: "Pro Features",
      description: "Deep dive into salary tracking, EMI management, and advanced analytics.",
      count: faqs.filter(f => f.category === "Pro Features").length
    },
    {
      icon: <Clock className="w-6 h-6 text-green-600" />,
      title: "Reminders & Dues",
      description: "How to set up and manage bill reminders and payment tracking.",
      count: faqs.filter(f => f.category === "Reminders & Dues").length
    },
    {
      icon: <Sparkles className="w-6 h-6 text-indigo-600" />,
      title: "AI & Smart Features",
      description: "Learn how to use our AI Scanner, Financial Chatbot, and Predictive Insights.",
      count: faqs.filter(f => f.category === "AI & Smart Features").length
    }
  ];

  const filteredFaqs = faqs.filter(faq => {
    const searchTerms = searchQuery.toLowerCase().split(' ').filter(term => term.length > 2); // Only match words longer than 2 chars (ignores "the", "is", etc.)
    const matchesSearch = searchTerms.length === 0 || searchTerms.some(term => 
      faq.question.toLowerCase().includes(term) || 
      faq.answer.toLowerCase().includes(term) ||
      faq.category.toLowerCase().includes(term)
    );
    
    // If user is searching, ignore category filter unless they specifically clicked it AFTER searching
    const matchesCategory = selectedCategory ? faq.category === selectedCategory : true;
    return matchesSearch && matchesCategory;
  });

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    // Auto-clear category when typing to search the whole database
    if (value.length > 0 && selectedCategory) {
      setSelectedCategory(null);
    }
  };

  const filteredCategories = categories.filter(cat => {
    const searchTerms = searchQuery.toLowerCase().split(' ').filter(term => term.length > 0);
    return searchTerms.length === 0 || searchTerms.some(term => 
      cat.title.toLowerCase().includes(term) ||
      cat.description.toLowerCase().includes(term)
    );
  });

  return (
    <div className={`min-h-screen bg-gradient-to-br ${isEmp ? 'from-blue-50 via-cyan-50 to-green-50' : 'from-[var(--accent-from)]/10 via-[var(--accent-to)]/5 to-transparent'} dark:from-gray-900 dark:via-gray-950 dark:to-gray-900 transition-colors duration-300`}>
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onNavigate(localStorage.getItem("token") ? "settings" : "landing")}
                className="text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"
              >
                <ArrowLeft className="w-5 h-5" />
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
            <div className="flex items-center bg-white/50 dark:bg-gray-800/50 backdrop-blur-md rounded-full p-1 border border-gray-200/50 dark:border-gray-700/50 shadow-sm">
              <button
                onClick={() => onModeChange && onModeChange('student')}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 ${!isEmp 
                  ? 'bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-hover)] text-white shadow-md transform scale-105' 
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}
              >
                Student
              </button>
              <button
                onClick={() => onModeChange && onModeChange('employee')}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 ${isEmp 
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-md transform scale-105' 
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}
              >
                Professional
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Header Section */}
      <section className="relative overflow-hidden py-16 lg:py-24 bg-white dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-800 text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 dark:text-white mb-4 tracking-tight">
            How can we help?
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-10">
            Select a trending topic or browse by category to find instant answers.
          </p>

          {/* Trending Topics Chips */}
          <div className="flex flex-wrap justify-center gap-3 max-w-3xl mx-auto">
            {[
              { label: "Reset Password", icon: <Lock className="w-3 h-3" /> },
              { label: "Demo Mode", icon: <Zap className="w-3 h-3" /> },
              { label: "Scan Receipt", icon: <Sparkles className="w-3 h-3" /> },
              { label: "Add Transaction", icon: <PlusCircle className="w-3 h-3" /> },
              { label: "Export PDF", icon: <FileText className="w-3 h-3" /> },
              { label: "Security", icon: <Shield className="w-3 h-3" /> },
              { label: "Salary Tracker", icon: <Briefcase className="w-3 h-3" /> },
              { label: "CampusSense", icon: <Bot className="w-3 h-3" /> }
            ].map((topic) => (
              <button
                key={topic.label}
                onClick={() => {
                  setSearchQuery(topic.label);
                  setSelectedCategory(null);
                  document.getElementById('faq-section')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold transition-all duration-300
                  ${searchQuery === topic.label 
                    ? `bg-gradient-to-r ${isEmp ? 'from-blue-600 to-cyan-600' : 'from-[var(--accent-primary)] to-[var(--accent-hover)]'} text-white shadow-lg scale-105` 
                    : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700"
                  }`}
              >
                {topic.icon}
                {topic.label}
              </button>
            ))}
          </div>

          {searchQuery && (
            <button 
              onClick={() => setSearchQuery("")}
              className="mt-8 text-xs font-bold text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 uppercase tracking-widest flex items-center justify-center gap-2 mx-auto"
            >
              <X className="w-3 h-3" />
              Clear Selection
            </button>
          )}
        </div>

        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className={`absolute -top-24 -left-24 w-96 h-96 ${isEmp ? 'bg-blue-500/10' : 'bg-accent-glow-subtle0/10'} rounded-full blur-3xl`}></div>
          <div className={`absolute -bottom-24 -right-24 w-96 h-96 ${isEmp ? 'bg-cyan-500/10' : 'bg-blue-500/10'} rounded-full blur-3xl`}></div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredCategories.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredCategories.map((cat, idx) => (
                <Card 
                  key={idx} 
                  onClick={() => {
                    setSelectedCategory(cat.title);
                    setSearchQuery("");
                    const faqSection = document.getElementById('faq-section');
                    faqSection?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border-2 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm group cursor-pointer ${
                    selectedCategory === cat.title ? "border-[var(--accent-primary)] shadow-accent-glow-subtle" : "border-transparent"
                  }`}
                >
                  <div className="w-12 h-12 rounded-2xl bg-gray-50 dark:bg-gray-700 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    {cat.icon}
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{cat.title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">{cat.description}</p>
                  <span className={`text-xs font-semibold ${isEmp ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--accent-primary)]'}`}>{cat.count} articles</span>
                </Card>
              ))}
            </div>
          ) : (
            searchQuery && (
              <div className="text-center py-10">
                <p className="text-gray-500 dark:text-gray-400">No categories matching "{searchQuery}"</p>
              </div>
            )
          )}
        </div>
      </section>

      {/* FAQ & Support Section */}
      <section className="pb-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-3 gap-12">
            {/* FAQs */}
            <div className="lg:col-span-2" id="faq-section">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                  <HelpCircle className={`w-7 h-7 ${isEmp ? 'text-blue-600' : 'text-[var(--accent-primary)]'}`} />
                  {selectedCategory ? `${selectedCategory} Articles` : "Frequently Asked Questions"}
                </h2>
                {selectedCategory && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setSelectedCategory(null)}
                    className={`${isEmp ? 'text-blue-600 dark:text-blue-400 hover:text-blue-700' : 'text-[var(--accent-primary)] hover:text-[var(--accent-primary)]'} font-semibold`}
                  >
                    View All Articles
                  </Button>
                )}
              </div>
              <div className="space-y-4">
                {filteredFaqs.length > 0 ? (
                  filteredFaqs.map((faq, idx) => (
                    <FAQItem key={idx} question={faq.question} answer={faq.answer} />
                  ))
                ) : (
                  <div className="text-center py-10 bg-white/50 dark:bg-gray-800/50 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-700">
                    <HelpCircle className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-500 dark:text-gray-400 font-medium">
                      No FAQs found matching "{searchQuery}"
                    </p>
                    <button 
                      onClick={() => setSearchQuery("")}
                      className={`mt-4 ${isEmp ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--accent-primary)]'} font-semibold hover:underline`}
                    >
                      Clear search
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Support Sidebar */}
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-8 flex items-center gap-3">
                <MessageSquare className="w-7 h-7 text-blue-600" />
                Contact Support
              </h2>
              
              <Card className={`p-6 border-0 shadow-lg bg-gradient-to-br ${isEmp ? 'from-blue-600 to-cyan-600' : 'from-[var(--accent-primary)] to-[var(--accent-hover)]'} text-white`}>
                <h3 className="text-xl font-bold mb-4">Still need help?</h3>
                <p className={`${isEmp ? 'text-blue-50' : 'text-[var(--accent-primary)]'} mb-6`}>Our support team is always here to help you with any issues or questions.</p>
                <a href="mailto:campusspend@gmail.com" className="block">
                  <Button className={`w-full bg-white ${isEmp ? 'text-blue-600' : 'text-[var(--accent-primary)]'} hover:bg-gray-100 font-bold h-12`}>
                    <Mail className="w-4 h-4 mr-2" />
                    Email Support
                  </Button>
                </a>
              </Card>

              <Card className="p-6 border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
                <h3 className="font-bold text-gray-900 dark:text-white mb-4">Quick Links</h3>
                <div className="space-y-3">
                  <button onClick={() => onNavigate('privacy-policy')} className={`flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 ${isEmp ? 'hover:text-blue-600 dark:hover:text-blue-400' : 'hover:text-[var(--accent-primary)] dark:hover:text-[var(--accent-primary)]'} transition-colors`}>
                    <Book className="w-4 h-4" />
                    Privacy Policy
                  </button>
                  <button onClick={() => onNavigate('contact-us')} className={`flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 ${isEmp ? 'hover:text-blue-600 dark:hover:text-blue-400' : 'hover:text-[var(--accent-primary)] dark:hover:text-[var(--accent-primary)]'} transition-colors`}>
                    <Mail className="w-4 h-4" />
                    Contact Us
                  </button>
                  <button className={`flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 ${isEmp ? 'hover:text-blue-600 dark:hover:text-blue-400' : 'hover:text-[var(--accent-primary)] dark:hover:text-[var(--accent-primary)]'} transition-colors`}>
                    <User className="w-4 h-4" />
                    Terms of Service
                  </button>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12 border-t border-gray-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex justify-center items-center gap-2 mb-4">
              <div className={`w-8 h-8 bg-gradient-to-br ${isEmp ? 'from-blue-500 to-cyan-500' : 'from-[var(--accent-from)] to-[var(--accent-to)]'} rounded-lg flex items-center justify-center`}>
                <Wallet className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-white">{isEmp ? 'CampusSpend Pro' : 'CampusSpend'}</span>
            </div>
            <p className="text-sm mb-6 max-w-md mx-auto">Making money management simple for students and professionals everywhere.</p>
            <div className="flex justify-center gap-8 text-sm">
              <button onClick={() => onNavigate(localStorage.getItem("token") ? "dashboard" : "landing")} className="hover:text-white transition-colors text-sm font-normal">Home</button>
              <button onClick={() => onNavigate('privacy-policy')} className="hover:text-white transition-colors text-sm font-normal">Privacy</button>
              <button onClick={() => onNavigate('contact-us')} className="hover:text-white transition-colors text-sm font-normal">Contact Us</button>
              <button onClick={() => onNavigate('signup')} className="hover:text-white transition-colors text-sm font-normal">Get Started</button>
            </div>
            <div className="mt-8 pt-8 border-t border-gray-800">
              <p>&copy; 2026 CampusSpend. Made By Himakar. All Rights Reserved.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
