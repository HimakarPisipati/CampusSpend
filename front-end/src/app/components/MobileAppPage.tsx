import { useState, useEffect, useRef } from "react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { CustomModal } from "./ui/CustomModal";
import { 
  Smartphone, 
  Apple, 
  Play, 
  Zap, 
  ShieldCheck, 
  Bell, 
  Camera, 
  ArrowLeft,
  CheckCircle2,
  Globe,
  Wallet,
  PieChart,
  Target
} from "lucide-react";

interface MobileAppPageProps {
  onNavigate: (page: string) => void;
  userMode?: string;
}

export function MobileAppPage({ onNavigate, userMode = 'student' }: MobileAppPageProps) {
  const isEmp = userMode === 'employee';
  
  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [modalConfig, setModalConfig] = useState<{
    title: string;
    description: string;
    type: 'success' | 'error' | 'confirm' | 'info' | 'warning' | 'question';
    onConfirm?: () => void;
    showConfirm?: boolean;
    confirmText?: string;
  }>({ title: '', description: '', type: 'info' });

  const downloadRef = useRef<HTMLDivElement>(null);

  const scrollToDownload = () => {
    downloadRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleAndroidDownload = () => {
    // Trigger download
    const link = document.createElement('a');
    link.href = '/CampusSpend.apk';
    link.download = 'CampusSpend.apk';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Show Thank You Modal
    setModalConfig({
      title: "Download Started!",
      description: "Thanks for downloading CampusSpend for Android. We'd love to hear your feedback! Please take a moment to rate us on the landing page.",
      type: 'success',
      confirmText: "Rate Now",
      showConfirm: true,
      onConfirm: () => onNavigate('landing')
    });
    setShowModal(true);
  };

  const theme = {
    gradient: isEmp ? 'from-blue-600 to-cyan-600' : 'from-[var(--accent-primary)] to-[var(--accent-hover)]',
    text: isEmp ? 'text-blue-600' : 'text-[var(--accent-primary)]',
    bg: isEmp ? 'bg-blue-50' : 'bg-accent-glow-subtle',
    border: isEmp ? 'border-blue-100' : 'border-accent-glow-subtle',
    icon: isEmp ? 'text-blue-500' : 'text-[var(--accent-primary)]',
    badge: isEmp ? 'bg-blue-100 text-blue-700' : 'bg-accent-glow-subtle text-[var(--accent-primary)]'
  };

  const features = [
    {
      icon: <Bell className={`w-6 h-6 ${theme.icon}`} />,
      title: "Smart Reminders",
      description: "Never miss a bill payment with our intelligent reminder system."
    },
    {
      icon: <PieChart className={`w-6 h-6 ${theme.icon}`} />,
      title: "Visual Analytics",
      description: "Understand your spending habits with detailed charts and categories."
    },
    {
      icon: <Target className={`w-6 h-6 ${theme.icon}`} />,
      title: "Goal Tracking",
      description: "Set and monitor savings goals for your next big purchase or trip."
    },
    {
      icon: <Zap className={`w-6 h-6 ${theme.icon}`} />,
      title: "Real-time Sync",
      description: "All your data is instantly synced between your mobile app and web dashboard."
    }
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors duration-300">
      {/* Navigation Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <button 
            onClick={() => onNavigate('landing')}
            className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Home</span>
          </button>
          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 bg-gradient-to-br ${theme.gradient} rounded-lg flex items-center justify-center`}>
              <Wallet className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-gray-900 dark:text-white">CampusSpend</span>
          </div>
        </div>
      </header>

      <main className="pt-24 pb-20">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 mb-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${theme.badge} text-xs font-bold uppercase tracking-wider mb-6`}>
                <Smartphone className="w-4 h-4" />
                Mobile App Now Available
              </div>
              <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
                Manage your money <span className={`bg-gradient-to-r ${theme.gradient} bg-clip-text text-transparent`}>on the go</span>
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-400 mb-10 leading-relaxed">
                Take the power of {isEmp ? 'CampusSpend Pro' : 'CampusSpend'} with you. Available now for both iOS and Android devices with a seamless sync experience.
              </p>
              
              <div className="flex flex-wrap gap-4">
                <Button 
                  onClick={scrollToDownload}
                  size="lg" 
                  className="bg-black hover:bg-gray-800 text-white rounded-2xl h-16 px-8 flex items-center gap-3 transition-transform hover:scale-105"
                >
                  <Play className="w-8 h-8 fill-white" />
                  <div className="text-left">
                    <div className="text-[10px] uppercase font-bold opacity-70">Get the app for</div>
                    <div className="text-xl font-bold leading-none">Android & iOS</div>
                  </div>
                </Button>
              </div>

              <div className="mt-8 flex items-center gap-6">
                <div className="flex -space-x-2">
                  {[1,2,3,4].map(i => (
                    <div key={i} className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 border-2 border-white dark:border-gray-800 flex items-center justify-center text-[10px] font-bold">U{i}</div>
                  ))}
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  <span className="font-bold text-gray-900 dark:text-white">10k+</span> students already using the app
                </p>
              </div>
            </div>
            
            <div className="relative">
              <div className={`absolute -inset-4 bg-gradient-to-r ${theme.gradient} rounded-3xl blur-2xl opacity-20 animate-pulse`}></div>
              <img 
                src="/mobile-app-mockup.png" 
                alt="Mobile App Mockup" 
                className="relative rounded-3xl w-full shadow-2xl transition-transform duration-500 hover:scale-[1.02]"
              />
            </div>
          </div>
        </section>

        {/* Comparison Section */}
        <section ref={downloadRef} className={`py-20 ${theme.bg} dark:bg-gray-800/30 transition-colors`}>
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                Designed for your device
              </h2>
              <p className="text-gray-600 dark:text-gray-400">Optimized for performance and accessibility on both major platforms.</p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              <Card className="p-8 bg-white dark:bg-gray-800 border-0 shadow-xl overflow-hidden relative group hover:-translate-y-2 hover:shadow-2xl transition-all duration-500 min-h-[450px] flex flex-col">
                {/* Expanding corner accent */}
                <div className={`absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full -mr-16 -mt-16 transition-all duration-700 ease-out group-hover:scale-[3] group-hover:opacity-50`}></div>
                
                {/* Background Symbol */}
                <div className="absolute -bottom-8 -right-8 opacity-0 group-hover:opacity-[0.04] dark:group-hover:opacity-[0.08] transition-all duration-700 transform group-hover:-translate-y-4 group-hover:-translate-x-4 group-hover:scale-110 group-hover:-rotate-12 pointer-events-none z-0">
                  <Apple className="w-64 h-64 text-blue-500" />
                </div>

                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-8">
                  <div>
                    <h3 className="text-xl font-bold dark:text-white">CampusSpend for iOS</h3>
                    <p className="text-sm text-gray-500">Requires iOS 15.0 or later</p>
                  </div>
                  <div className="relative group">
                    <Button 
                      disabled
                      size="sm"
                      className="bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 rounded-lg h-10 px-4 flex items-center gap-2 cursor-not-allowed border border-gray-100 dark:border-gray-600"
                    >
                      <Apple className="w-4 h-4 opacity-50" />
                      <span className="text-xs font-bold text-gray-400">Download for iOS</span>
                    </Button>
                    <div className="absolute -top-2 -right-1 bg-accent-glow-subtle0 text-white text-[8px] font-bold px-2 py-0.5 rounded-full shadow-lg">
                      Soon
                    </div>
                  </div>
                </div>
                <ul className="space-y-4 flex-grow">
                  {['Full Transaction History', 'Advanced Expense Analytics', 'Dynamic Budget Planning', 'Savings Goals Tracking'].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                </div>
              </Card>

              <Card className="p-8 bg-white dark:bg-gray-800 border-0 shadow-xl overflow-hidden relative group hover:-translate-y-2 hover:shadow-2xl transition-all duration-500 min-h-[450px] flex flex-col">
                {/* Expanding corner accent */}
                <div className={`absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full -mr-16 -mt-16 transition-all duration-700 ease-out group-hover:scale-[3] group-hover:opacity-50`}></div>
                
                {/* Background Symbol */}
                <div className="absolute -bottom-8 -right-8 opacity-0 group-hover:opacity-[0.04] dark:group-hover:opacity-[0.08] transition-all duration-700 transform group-hover:-translate-y-4 group-hover:-translate-x-4 group-hover:scale-110 group-hover:rotate-12 pointer-events-none z-0">
                  <Smartphone className="w-64 h-64 text-green-500" />
                </div>

                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-8">
                  <div>
                    <h3 className="text-xl font-bold dark:text-white">CampusSpend for Android</h3>
                    <p className="text-sm text-gray-500">Requires Android 8.0 or later</p>
                  </div>
                  <Button 
                    size="sm" 
                    onClick={handleAndroidDownload}
                    className="bg-green-600 hover:bg-green-700 text-white rounded-lg h-10 px-4 flex items-center gap-2 transition-transform hover:scale-[1.05]"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    <span className="text-xs font-bold text-white">Download for Android</span>
                  </Button>
                </div>
                <ul className="space-y-4 flex-grow">
                  {['Monthly Salary Tracker', 'EMI & Debt Management', 'Smart Bill Reminders', 'Real-time Data Sync'].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                </div>
              </Card>
            </div>
          </div>
        </section>

        {/* App Features */}
        <section className="py-20 max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Powerful App Features
            </h2>
            <p className="text-gray-600 dark:text-gray-400">The full power of CampusSpend, now optimized for your mobile device.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, i) => (
              <div key={i} className="p-6 rounded-2xl border border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700 transition-all">
                <div className={`w-12 h-12 ${theme.bg} rounded-xl flex items-center justify-center mb-6`}>
                  {feature.icon}
                </div>
                <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{feature.title}</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Global Access */}
        <section className="max-w-4xl mx-auto px-4 text-center py-20">
          <div className={`w-20 h-20 bg-gradient-to-br ${theme.gradient} rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-xl shadow-accent-glow-subtle`}>
            <Globe className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-6">
            Sync across all your devices
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-10 leading-relaxed">
            Start adding an expense on your phone and see it instantly on your desktop. Your financial data is always in sync, always accessible.
          </p>
          <Button 
            onClick={() => onNavigate('signup')}
            className={`h-12 px-8 bg-gradient-to-r ${theme.gradient} text-white rounded-xl font-bold hover:shadow-lg transition-all`}
          >
            Create Your Account
          </Button>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-gray-50 dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className={`w-8 h-8 bg-gradient-to-br ${theme.gradient} rounded-lg flex items-center justify-center`}>
              <Wallet className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-gray-900 dark:text-white">CampusSpend</span>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">© 2026 CampusSpend. All rights reserved.</p>
          <div className="flex justify-center gap-6">
            <button onClick={() => onNavigate('blog')} className="text-xs text-gray-400 hover:text-gray-600">Blog</button>
            <button onClick={() => onNavigate('privacy-policy')} className="text-xs text-gray-400 hover:text-gray-600">Privacy Policy</button>
            <button onClick={() => onNavigate('help-center')} className="text-xs text-gray-400 hover:text-gray-600">Help Center</button>
            <button onClick={() => onNavigate('roadmap')} className="text-xs text-gray-400 hover:text-gray-600">Roadmap</button>
            <button onClick={() => onNavigate('changelog')} className="text-xs text-gray-400 hover:text-gray-600">Changelog</button>
            <button onClick={() => onNavigate('security')} className="text-xs text-gray-400 hover:text-gray-600">Security</button>
            <button onClick={() => onNavigate('contact-us')} className="text-xs text-gray-400 hover:text-gray-600">Contact Us</button>
          </div>
        </div>
      </footer>

      <CustomModal 
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={modalConfig.title}
        description={modalConfig.description}
        type={modalConfig.type}
        showConfirm={modalConfig.showConfirm}
        confirmText={modalConfig.confirmText}
        onConfirm={modalConfig.onConfirm}
        cancelText="Maybe Later"
      />
    </div>
  );
}
