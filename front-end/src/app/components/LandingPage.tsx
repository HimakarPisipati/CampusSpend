import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { AccentColorPicker } from "./ui/AccentColorPicker";
import { HeroBackgroundSlider } from "./ui/HeroBackgroundSlider";
import { useAccent } from "../../context/AccentContext";
import {
  Wallet,
  PieChart,
  TrendingDown,
  FileText,
  Target,
  Zap,
  Shield,
  Sparkles,
  ArrowRight,
  Star,
  Sun,
  Moon,
  Briefcase,
  GraduationCap,
  DollarSign,
  BarChart3,
  Edit2,
  Trash2,
  MoreVertical,
  Apple,
  Play,
  ScanLine,
  Bot,
  TrendingUp
} from "lucide-react";



import { getReviews, addReview, updateReview, deleteReview } from "../../api/services";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "./ui/dialog";
import { Textarea } from "./ui/textarea";

interface LandingPageProps {
  onNavigate: (page: string) => void;
  userMode?: string;
  onModeChange?: (mode: string) => void;
}


export function LandingPage({ onNavigate, userMode = "student", onModeChange }: LandingPageProps) {
  const [isDark, setIsDark] = useState(() => {
    return document.documentElement.classList.contains("dark") ||
      localStorage.getItem("theme") !== "light";
  });
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isEmp = userMode === 'employee';

  const updateLandingMode = (mode: 'student' | 'employee') => {
    if (onModeChange) onModeChange(mode);
  };

  useEffect(() => {
    // Update browser tab title based on mode
    document.title = isEmp ? "CampusSpend Pro" : "CampusSpend";

    if (isDark) {


      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [isDark, isEmp]);


  const studentFeatures = [
    {
      icon: <ScanLine className="w-8 h-8" style={{ color: "var(--accent-primary)" }} />,
      title: "AI Receipt Scanner",
      description: "Snap a photo and let CampusSense extract amounts, merchants, and items instantly."
    },
    {
      icon: <Bot className="w-8 h-8 text-blue-500" />,
      title: "CampusSense Chat",
      description: "Ask your data anything. 'Can I afford a new phone?' Get instant AI financial advice."
    },
    {
      icon: <Sparkles className="w-8 h-8 text-green-500" />,
      title: "Smart Auto-Categorization",
      description: "AI automatically organizes your expenses so you never have to manually select categories again."
    },
    {
      icon: <TrendingUp className="w-8 h-8 text-orange-500" />,
      title: "Predictive Spending",
      description: "Stay ahead with AI forecasts that warn you before you exceed your monthly student budget."
    }
  ];

  const employeeFeatures = [
    {
      icon: <ScanLine className="w-8 h-8 text-blue-500" />,
      title: "AI Expense Auditor",
      description: "Scan professional receipts and bills. Automate your expense logging with 99% accuracy."
    },
    {
      icon: <Bot className="w-8 h-8 text-cyan-500" />,
      title: "CampusSense Pro Chat",
      description: "Conversational insights into your salary trends, EMI health, and professional savings goals."
    },
    {
      icon: <Sparkles className="w-8 h-8 text-green-500" />,
      title: "Intelligent Tax Tracker",
      description: "Smart categorization of tax-deductible expenses to maximize your professional savings."
    },
    {
      icon: <TrendingUp className="w-8 h-8 text-orange-500" />,
      title: "Wealth Forecasts",
      description: "Advanced AI models that predict your end-of-year savings based on current salary and spend."
    }
  ];

  const features = isEmp ? employeeFeatures : studentFeatures;

  // --- Reviews State & Logic ---
  const [reviews, setReviews] = useState<any[]>([]);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isAllReviewsModalOpen, setIsAllReviewsModalOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<any>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const currentUser = JSON.parse(localStorage.getItem("user") || "null");

  const fetchReviews = async () => {
    try {
      const res = await getReviews();
      if (res.data && res.data.length > 0) {
        setReviews(res.data);
      } else {
        setReviews([]);
      }

    } catch (err) {
      console.error("Failed to fetch reviews:", err);
      setReviews([]);
    }
  };

  useEffect(() => {
    fetchReviews();

    // Check for pending review action after login
    const pending = localStorage.getItem("pendingAction");
    if (pending === "writeReview" && localStorage.getItem("token")) {
      setIsReviewModalOpen(true);
      localStorage.removeItem("pendingAction");
    }
  }, []);


  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    if (!token) {
      toast.warning("Please login to write a review!");
      localStorage.setItem("pendingAction", "writeReview");
      onNavigate("login");
      return;
    }

    setSubmitting(true);
    try {
      if (editingReview) {
        await updateReview(editingReview.id, { rating, comment });
        toast.success("Review updated! ⭐");
      } else {
        await addReview({ rating, comment });
        toast.success("Thank you for your review! ⭐");
      }
      setIsReviewModalOpen(false);
      setEditingReview(null);
      setComment("");
      setRating(5);
      fetchReviews(); // Refresh list
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to submit review");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReview = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete your review?")) return;
    try {
      await deleteReview(id);
      fetchReviews();
      toast.success("Review deleted");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to delete review");
    }
  };

  const openEditModal = (review: any) => {
    setEditingReview(review);
    setRating(review.rating);
    setComment(review.comment);
    setIsReviewModalOpen(true);
  };



  return (
    <div
      style={!isEmp ? {
        backgroundImage: `linear-gradient(to bottom right, rgba(var(--accent-rgb), 0.08), rgba(var(--accent-rgb), 0.02), transparent)`
      } : undefined}
      className="min-h-screen transition-colors duration-300"
    >
      {/* Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-white/85 dark:bg-slate-950/85 backdrop-blur-md border-b border-gray-200/80 dark:border-white/10 shadow-sm' 
          : 'bg-white/50 dark:bg-slate-950/40 backdrop-blur-md border-b border-gray-200/40 dark:border-white/10 shadow-xs'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo Section */}
            <div className="flex-1 flex items-center">
              <div className="flex items-center gap-2">
                <div
                  style={!isEmp ? {
                    background: "var(--accent-gradient, linear-gradient(135deg, var(--accent-from), var(--accent-to)))"
                  } : undefined}
                  className={`w-10 h-10 ${isEmp ? 'bg-gradient-to-br from-blue-500 to-cyan-500' : ''} rounded-xl flex items-center justify-center`}
                >
                  <Wallet className="w-6 h-6 text-white" />
                </div>
                <span
                  style={!isEmp ? {
                    backgroundImage: "var(--accent-gradient, linear-gradient(135deg, var(--accent-from), var(--accent-to)))",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent"
                  } : undefined}
                  className={`text-xl font-bold ${isEmp ? 'bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent' : 'bg-clip-text text-transparent'}`}
                >
                  {isEmp ? 'CampusSpend Pro' : 'CampusSpend'}
                </span>
              </div>
            </div>

            {/* Centered Navigation Links with whitespace-nowrap preventing wrapping */}
            <div className="hidden md:flex flex-1 items-center justify-center gap-6 pl-12 lg:pl-20">
              <button onClick={() => onNavigate('features')} className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors font-medium whitespace-nowrap">Features</button>
              <a href="#testimonials" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors font-medium whitespace-nowrap">Testimonials</a>
              <button onClick={() => onNavigate('privacy-policy')} className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors font-medium whitespace-nowrap">Privacy Policy</button>
            </div>


            {/* Action Section */}
            <div className="flex-1 flex items-center justify-end gap-3">

              {/* Mode Toggle */}
              <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-full p-0.5">
                <button
                  onClick={() => updateLandingMode('student')}
                  style={!isEmp ? {
                    backgroundColor: "var(--accent-primary)",
                    boxShadow: "0 2px 8px var(--accent-glow)"
                  } : undefined}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${!isEmp
                    ? 'text-white'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                    }`}
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  Student
                </button>
                <button
                  onClick={() => updateLandingMode('employee')}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${isEmp
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                    }`}
                >
                  <Briefcase className="w-3.5 h-3.5" />
                  Employee
                </button>
              </div>

              {/* Theme Toggle */}
              <button
                onClick={() => setIsDark(!isDark)}
                className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-yellow-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                title={isDark ? "Switch to light mode" : "Switch to dark mode"}
              >
                {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>

              {/* Accent Color Picker (Hidden in Employee mode) */}
              {!isEmp && <AccentColorPicker align="right" userMode={userMode} />}

              <Button
                variant="ghost"
                onClick={() => onNavigate('login')}
                className="hidden sm:flex dark:text-gray-300 dark:hover:text-white dark:hover:bg-gray-800"
              >
                Login
              </Button>
              <Button
                onClick={() => onNavigate('signup')}
                style={{
                  background: isEmp
                    ? 'linear-gradient(135deg, #2563EB, #06B6D4)'
                    : 'linear-gradient(135deg, var(--accent-from), var(--accent-to))',
                  boxShadow: isEmp
                    ? '0 4px 14px rgba(37, 99, 235, 0.25)'
                    : '0 4px 14px var(--accent-glow)'
                }}
                className="text-white font-medium hover:opacity-95 transition-all shadow-md active:scale-95"
              >
                Get Started
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-28 pb-20 lg:pt-36 lg:pb-32">
        {/* Dimmed, Auto-Rotating Background Image Slideshow */}
        <HeroBackgroundSlider mode={isEmp ? "employee" : "student"} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center animate-in fade-in slide-in-from-bottom duration-1000">


            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6 drop-shadow-sm dark:drop-shadow-md">
              {isEmp ? 'Manage your salary.' : 'Track every rupee.'}
              <br />
              <span
                style={{
                  backgroundImage: isEmp
                    ? 'linear-gradient(135deg, #2563EB, #06B6D4, #10B981)'
                    : 'linear-gradient(135deg, var(--accent-from), var(--accent-to), #10B981)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
                className="bg-clip-text text-transparent"
              >
                Master every budget.
              </span>
            </h1>

            <p className="text-xl text-gray-700 dark:text-gray-300 mb-10 max-w-2xl mx-auto drop-shadow-xs dark:drop-shadow-sm font-medium">
              Experience the future of finance with <strong style={{ color: isEmp ? '#2563EB' : 'var(--accent-primary)' }}>CampusSense</strong>.
              Scan bills instantly, chat with your expenses, and build better habits with AI-powered predictions.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                size="lg"
                onClick={() => onNavigate('demo-login')}
                style={{
                  background: isEmp
                    ? 'linear-gradient(135deg, #2563EB, #06B6D4)'
                    : 'linear-gradient(135deg, var(--accent-from), var(--accent-to))',
                  boxShadow: isEmp
                    ? '0 8px 24px rgba(37, 99, 235, 0.35)'
                    : '0 8px 24px var(--accent-glow)'
                }}
                className="text-lg px-8 h-14 text-white font-semibold hover:opacity-95 hover:scale-105 transition-all shadow-xl"
              >
                Try Demo
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => onNavigate('signup')}
                className="text-lg px-8 h-14 border-2 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                Get Started Free
              </Button>
            </div>

            <div className="mt-12 flex items-center justify-center gap-8 text-sm text-gray-600 dark:text-gray-400">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-yellow-500" />
                <span>Free Forever</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-green-500" />
                <span>Secure & Private</span>
              </div>
              <div className="flex items-center gap-2">
                <Target
                  style={!isEmp ? { color: "var(--accent-primary)" } : undefined}
                  className={`w-5 h-5 ${isEmp ? 'text-blue-500' : ''}`}
                />
                <span>{isEmp ? 'Professional Grade' : 'Student Focused'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Decorative gradients */}
        <div
          style={{
            backgroundColor: isEmp ? "rgba(37, 99, 235, 0.25)" : "rgba(var(--accent-rgb), 0.25)"
          }}
          className="absolute top-0 left-1/4 w-96 h-96 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-3xl opacity-20 animate-pulse"
        ></div>
        <div
          style={{
            backgroundColor: isEmp ? "rgba(6, 182, 212, 0.2)" : "rgba(var(--accent-rgb), 0.2)"
          }}
          className="absolute top-0 right-1/4 w-96 h-96 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-3xl opacity-20 animate-pulse delay-1000"
        ></div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white dark:bg-gray-900 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              {isEmp ? 'Tools built for working professionals' : 'Everything you need to manage money'}
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              {isEmp
                ? 'Powerful features to manage salary, taxes, EMIs, and investments'
                : 'Powerful features designed specifically for student life and budgets'
              }
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card
                key={index}
                className="p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border-0 bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-800/80"
              >
                <div className="mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {feature.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section
        id="testimonials"
        style={!isEmp ? {
          backgroundImage: `linear-gradient(to bottom right, rgba(var(--accent-rgb), 0.05), rgba(var(--accent-rgb), 0.01))`
        } : undefined}
        className={`py-20 ${isEmp ? 'bg-gradient-to-br from-blue-50 to-cyan-50' : ''} dark:from-gray-950 dark:to-gray-900 transition-colors`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              {isEmp ? 'Trusted by professionals everywhere' : 'Loved by students across India'}
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              {isEmp
                ? 'Join thousands of professionals managing their finances smarter'
                : 'Join thousands of students who are taking control of their finances'
              }
            </p>
            <div className="mt-8 flex justify-center gap-4">
              <Dialog open={isReviewModalOpen} onOpenChange={(open) => {
                setIsReviewModalOpen(open);
                if (!open) setEditingReview(null);
              }}>
                <Button
                  variant="outline"
                  onClick={() => {
                    if (!localStorage.getItem("token")) {
                      localStorage.setItem("pendingAction", "writeReview");
                      onNavigate("login");
                    } else {
                      setEditingReview(null);
                      setRating(5);
                      setComment("");
                      setIsReviewModalOpen(true);
                    }
                  }}
                  style={!isEmp ? {
                    borderColor: "rgba(var(--accent-rgb), 0.3)",
                    color: "var(--accent-primary)"
                  } : undefined}
                  className={`border-2 ${isEmp ? 'border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400' : ''} hover:bg-white dark:hover:bg-gray-800`}
                >
                  Write a Review
                </Button>

                <DialogContent className="sm:max-w-md dark:bg-gray-900 dark:text-white dark:border-gray-800">
                  <DialogHeader>
                    <DialogTitle>{editingReview ? "Edit your review" : "Share your experience"}</DialogTitle>
                  </DialogHeader>

                  <form onSubmit={handleReviewSubmit} className="space-y-4 py-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Rating</label>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            className="focus:outline-none transition-transform active:scale-90"
                          >
                            <Star
                              className={`w-8 h-8 ${rating >= star ? "fill-yellow-400 text-yellow-400" : "text-gray-300 dark:text-gray-600"
                                }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Your Review</label>
                      <Textarea
                        placeholder="What do you think about CampusSpend?"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        className="h-32 dark:bg-gray-800 dark:border-gray-700"
                        required
                      />
                    </div>
                    <DialogFooter>
                      <Button
                        type="submit"
                        disabled={submitting}
                        style={!isEmp ? {
                          background: "var(--accent-gradient, linear-gradient(135deg, var(--accent-from), var(--accent-to)))",
                          boxShadow: "0 4px 14px var(--accent-glow)"
                        } : undefined}
                        className={`w-full ${isEmp ? 'bg-gradient-to-r from-blue-600 to-cyan-600' : ''} text-white font-medium`}
                      >
                        {submitting ? "Submitting..." : (editingReview ? "Update Review" : "Submit Review")}
                      </Button>

                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>

              {reviews.length > 3 && (
                <Dialog open={isAllReviewsModalOpen} onOpenChange={setIsAllReviewsModalOpen}>

                  <Button
                    variant="ghost"
                    onClick={() => setIsAllReviewsModalOpen(true)}
                    style={!isEmp ? { color: "var(--accent-primary)" } : undefined}
                    className={`${isEmp ? 'text-blue-600 dark:text-blue-400' : ''} font-semibold hover:bg-white/50 dark:hover:bg-gray-800/50`}
                  >
                    See All Reviews ({reviews.length})
                  </Button>
                  <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto dark:bg-gray-900 dark:text-white dark:border-gray-800 custom-scrollbar">
                    <DialogHeader>
                      <DialogTitle className="text-2xl mb-4">All User Reviews</DialogTitle>
                    </DialogHeader>
                    <div className="grid sm:grid-cols-2 gap-4 py-4">
                      {reviews.map((testimonial, index) => (
                        <Card
                          key={index}
                          className="p-4 bg-gray-50 dark:bg-gray-800/50 border-0 shadow-sm flex flex-col justify-between"
                        >
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex gap-1">
                              {[...Array(testimonial.rating)].map((_, i) => (
                                <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                              ))}
                            </div>
                            {currentUser && (currentUser._id === testimonial.user_id || currentUser.id === testimonial.user_id) && (


                              <div className="flex gap-2">
                                <button
                                  onClick={() => {
                                    setIsAllReviewsModalOpen(false);
                                    openEditModal(testimonial);
                                  }}
                                  className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-gray-500 transition-colors"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => {
                                    handleDeleteReview(testimonial.id);
                                  }}
                                  className="p-1 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg text-red-500 transition-colors"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>

                          <p className="text-sm text-gray-700 dark:text-gray-300 mb-4 italic">"{testimonial.comment || testimonial.content}"</p>
                          <div>
                            <div className="font-semibold text-sm text-gray-900 dark:text-white">{testimonial.user_name || testimonial.name}</div>
                            <div className="text-xs text-gray-600 dark:text-gray-400 capitalize">{testimonial.user_mode || testimonial.role}</div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {reviews.slice(0, 3).map((testimonial, index) => (

              <Card
                key={index}
                className="p-6 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg flex flex-col justify-between"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex gap-1">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  {currentUser && (currentUser._id === testimonial.user_id || currentUser.id === testimonial.user_id) && (


                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditModal(testimonial)}
                        className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-gray-500 transition-colors"
                        title="Edit Review"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteReview(testimonial.id)}
                        className="p-1 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg text-red-500 transition-colors"
                        title="Delete Review"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                <p className="text-gray-700 dark:text-gray-300 mb-6 italic">"{testimonial.comment || testimonial.content}"</p>

                <div className="flex items-center gap-3">
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white">{testimonial.user_name || testimonial.name}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400 capitalize">{testimonial.user_mode || testimonial.role}</div>
                  </div>
                </div>
              </Card>
            ))}
          </div>


        </div>
      </section>

      {/* Mobile App Promotion */}
      <section className="py-20 bg-white dark:bg-gray-900 overflow-hidden">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div
            style={!isEmp ? {
              backgroundImage: `linear-gradient(to bottom right, rgba(var(--accent-rgb), 0.08), rgba(var(--accent-rgb), 0.02))`
            } : undefined}
            className={`rounded-[2.5rem] ${isEmp ? 'bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/30 dark:to-cyan-900/30' : 'bg-gray-50/50 dark:bg-gray-800/40'} p-12 md:p-20 flex flex-col md:flex-row items-center justify-between gap-16`}
          >
            <div className="md:w-1/2">
              <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-8">
                Download CampusSpend <br />
                <span
                  style={!isEmp ? {
                    backgroundImage: "var(--accent-gradient, linear-gradient(135deg, var(--accent-from), var(--accent-to)))",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent"
                  } : undefined}
                  className={`${isEmp ? 'bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent' : 'bg-clip-text text-transparent'}`}
                >
                  For Mobile
                </span>
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400 mb-10 leading-relaxed max-w-xl">
                Get the CampusSpend app to log expenses, track your budget, and stay on top of your finances anytime, anywhere. Download now for a seamless mobile experience.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button
                  onClick={() => onNavigate('mobile-app')}
                  style={!isEmp ? {
                    background: "var(--accent-gradient, linear-gradient(135deg, var(--accent-from), var(--accent-to)))",
                    boxShadow: "0 8px 24px var(--accent-glow)"
                  } : undefined}
                  className={`rounded-2xl h-14 px-10 text-lg ${isEmp ? 'bg-gradient-to-r from-blue-600 to-cyan-600' : ''} text-white shadow-xl transition-transform hover:scale-105`}
                >
                  Download Now
                </Button>
              </div>
            </div>
            <div className="md:w-1/2 relative flex justify-end">
              <div
                style={!isEmp ? {
                  backgroundColor: "var(--accent-primary)"
                } : undefined}
                className={`absolute -inset-10 ${isEmp ? 'bg-gradient-to-r from-blue-500 to-cyan-500' : ''} rounded-full blur-[100px] opacity-10 animate-pulse`}
              ></div>
              <img
                src="/mobile-app-mockup.png"
                alt="Mobile App"
                className="relative w-full max-w-xl drop-shadow-[0_35px_35px_rgba(0,0,0,0.3)] transition-transform hover:rotate-2 duration-700"
              />
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section
        style={!isEmp ? {
          background: "var(--accent-gradient, linear-gradient(135deg, var(--accent-from), var(--accent-to)))"
        } : undefined}
        className={`py-20 ${isEmp ? 'bg-gradient-to-r from-blue-600 to-cyan-600' : ''} text-white`}
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-6">
            {isEmp ? 'Ready to master your professional finances?' : 'Ready to take control of your money?'}
          </h2>
          <p className="text-xl mb-10 text-white/90">
            {isEmp
              ? 'Join CampusSpend Pro and track salary, EMIs, and investments'
              : 'Join CampusSpend today and start your journey to smarter spending'
            }
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              size="lg"
              onClick={() => onNavigate('signup')}
              style={!isEmp ? { color: "var(--accent-primary)" } : undefined}
              className={`bg-white ${isEmp ? 'text-blue-600' : ''} hover:bg-gray-100 text-lg px-8 h-14 shadow-lg`}
            >
              Get Started Free
            </Button>
            <Button
              size="lg"
              onClick={() => {
                localStorage.setItem("demoLogin", "true");
                onNavigate('login');
              }}
              className="text-lg px-8 h-14 border-2 border-white text-white bg-transparent hover:bg-white/10"
            >
              Try Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div
                  style={!isEmp ? {
                    background: "var(--accent-gradient, linear-gradient(135deg, var(--accent-from), var(--accent-to)))"
                  } : undefined}
                  className={`w-8 h-8 ${isEmp ? 'bg-gradient-to-br from-blue-500 to-cyan-500' : ''} rounded-lg flex items-center justify-center`}
                >
                  <Wallet className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-white">{isEmp ? 'CampusSpend Pro' : 'CampusSpend'}</span>
              </div>
              <p className="text-sm">
                {isEmp ? 'Smart financial management for working professionals.' : 'Making money management simple for students everywhere.'}
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-white mb-4">Product</h3>
              <ul className="space-y-2 text-sm">
                <li><button onClick={() => onNavigate('features')} className="hover:text-white transition-colors text-sm font-normal">Features</button></li>
                <li><button onClick={() => onNavigate('mobile-app')} className="hover:text-white transition-colors text-sm font-normal">Mobile App</button></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-white mb-4">Company</h3>
              <div className="grid grid-cols-2 gap-x-8 text-sm">
                <ul className="space-y-2">
                  <li><button onClick={() => onNavigate('about')} className="hover:text-white transition-colors text-sm font-normal text-left">About Us</button></li>
                  <li><button onClick={() => onNavigate('blog')} className="hover:text-white transition-colors text-sm font-normal text-left">Blog</button></li>
                  <li><button onClick={() => onNavigate('changelog')} className="hover:text-white transition-colors text-sm font-normal text-left">Changelog</button></li>
                </ul>
                <ul className="space-y-2">
                  <li><button onClick={() => onNavigate('roadmap')} className="hover:text-white transition-colors text-sm font-normal text-left">Roadmap</button></li>
                  <li><button onClick={() => onNavigate('security')} className="hover:text-white transition-colors text-sm font-normal text-left">Security</button></li>
                </ul>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-white mb-4">Support</h3>
              <ul className="space-y-2 text-sm">
                <li><button onClick={() => onNavigate('help-center')} className="hover:text-white transition-colors text-sm font-normal">Help Center</button></li>
                <li><button onClick={() => onNavigate('contact-us')} className="hover:text-white transition-colors text-sm font-normal">Contact Us</button></li>
                <li><button onClick={() => onNavigate('privacy-policy')} className="hover:text-white transition-colors text-sm font-normal">Privacy Policy</button></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 text-center text-sm">
            <p>&copy; 2026 CampusSpend. All Rights Reserved</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
