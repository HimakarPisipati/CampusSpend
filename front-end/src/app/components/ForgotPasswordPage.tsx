import React, { useState, useEffect, useRef } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card } from "./ui/card";
import { Mail, Lock, ArrowLeft, ShieldCheck, KeyRound, Check, Eye, EyeOff, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { forgotPassword, resetPassword, resendOtp } from "../../api/services";
import { toast } from "sonner";

const checkPasswordStrength = (pass: string) => {
  const criteria = [
    { label: "8+ characters", met: pass.length >= 8 },
    { label: "Uppercase (A-Z)", met: /[A-Z]/.test(pass) },
    { label: "Lowercase (a-z)", met: /[a-z]/.test(pass) },
    { label: "Number (0-9)", met: /[0-9]/.test(pass) },
    { label: "Special char (@$!%*?&)", met: /[!@#$%^&*(),.?":{}|<>]/.test(pass) },
  ];
  
  const score = criteria.filter((c) => c.met).length;
  
  let label = "";
  let colorClass = "bg-gray-200 dark:bg-gray-700";
  let textColorClass = "text-gray-400";
  
  if (pass.length > 0) {
    if (score <= 1) {
      label = "Weak 😟";
      colorClass = "bg-red-500";
      textColorClass = "text-red-500";
    } else if (score === 2) {
      label = "Fair 😐";
      colorClass = "bg-orange-500";
      textColorClass = "text-orange-500";
    } else if (score === 3) {
      label = "Good 🙂";
      colorClass = "bg-yellow-500";
      textColorClass = "text-yellow-500";
    } else if (score === 4) {
      label = "Strong 🟢";
      colorClass = "bg-green-500";
      textColorClass = "text-green-500";
    } else if (score === 5) {
      label = "Very Strong 💪";
      colorClass = "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.4)]";
      textColorClass = "text-emerald-500";
    }
  }
  
  return { criteria, score, label, colorClass, textColorClass };
};
interface ForgotPasswordPageProps {
    onNavigate: (page: string) => void;
    userMode?: string;
}

export function ForgotPasswordPage({ onNavigate, userMode }: ForgotPasswordPageProps) {
    const [step, setStep] = useState<"email" | "otp" | "newPassword" | "success">("email");
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState(["", "", "", "", "", ""]);
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [resendCooldown, setResendCooldown] = useState(0);
    const [isPasswordFocused, setIsPasswordFocused] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    const isEmp = userMode === 'employee';
    const { criteria, score, label, colorClass, textColorClass } = checkPasswordStrength(newPassword);
    const showStrengthPanel = isPasswordFocused || newPassword.length > 0;
    const bgGradient = isEmp ? 'from-blue-50 via-cyan-50 to-green-50' : 'from-[var(--accent-from)]/10 via-[var(--accent-to)]/5 to-transparent';
    const gradient = isEmp ? 'from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700' : 'from-[var(--accent-primary)] to-[var(--accent-hover)] hover:opacity-90';
    const iconGradient = isEmp ? 'from-blue-500 to-cyan-500' : 'from-[var(--accent-from)] to-[var(--accent-to)]';
    const accentText = isEmp ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--accent-primary)]';
    const accentHover = isEmp ? 'hover:text-blue-700 dark:hover:text-blue-300' : 'hover:text-[var(--accent-primary)] dark:hover:text-[var(--accent-primary)]';
    const focusRing = isEmp ? 'focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800' : 'focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--accent-glow)] dark:focus:ring-[var(--accent-glow)]';

    const focusRingInput = isEmp ? 'focus:ring-blue-100 dark:focus:ring-blue-900/20' : 'focus:ring-accent-glow-subtle dark:focus:ring-[var(--accent-glow)]';
    const focusBorderInput = isEmp ? 'focus:border-blue-500' : 'focus:border-[var(--accent-primary)]';
    const focusIconInput = isEmp ? 'group-focus-within:text-blue-500' : 'group-focus-within:text-[var(--accent-primary)]';

    useEffect(() => {
        if (resendCooldown > 0) {
            const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [resendCooldown]);

    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        try {
            await forgotPassword({ email });
            setStep("otp");
            setResendCooldown(60);
            toast.info("Password reset OTP sent to your email!");
        } catch (err: any) {
            const msg = err?.response?.data?.message || "Failed to send OTP ❌";
            setError(msg);
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    const handleOtpChange = (index: number, value: string) => {
        setError("");
        if (value.length > 1) {
            const chars = value.replace(/\D/g, "").split("").slice(0, 6);
            const newOtp = [...otp];
            chars.forEach((char, i) => {
                if (index + i < 6) newOtp[index + i] = char;
            });
            setOtp(newOtp);
            const nextIndex = Math.min(index + chars.length, 5);
            inputRefs.current[nextIndex]?.focus();
            return;
        }
        if (!/^\d*$/.test(value)) return;
        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);
        if (value && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handleVerifyOtp = () => {
        const otpString = otp.join("");
        if (otpString.length !== 6) {
            setError("Please enter the full 6-digit code");
            toast.warning("Please enter the full 6-digit code");
            return;
        }
        setError("");
        setStep("newPassword");
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        if (newPassword !== confirmPassword) {
            setError("Passwords don't match");
            toast.error("Passwords don't match");
            return;
        }
        if (newPassword.length < 6) {
            setError("Password must be at least 6 characters");
            toast.error("Password must be at least 6 characters");
            return;
        }

        setLoading(true);
        try {
            await resetPassword({ email, otp: otp.join(""), newPassword });
            setStep("success");
            toast.success("Password reset successfully! 🎉");
        } catch (err: any) {
            const msg = err?.response?.data?.message || "Failed to reset password ❌";
            setError(msg);
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    const handleResendOtp = async () => {
        if (resendCooldown > 0) return;
        try {
            await forgotPassword({ email });
            setResendCooldown(60);
            setError("");
            toast.success("OTP resent to your email ✅");
        } catch (err: any) {
            const msg = err?.response?.data?.message || "Failed to resend OTP ❌";
            setError(msg);
            toast.error(msg);
        }
    };

    return (
        <div className={`min-h-screen bg-gradient-to-br ${bgGradient} dark:from-gray-900 dark:via-gray-950 dark:to-gray-900 flex items-center justify-center p-4 transition-colors`}>
            <Card className="w-full max-w-md p-8 lg:p-12 bg-white/80 dark:bg-gray-800/90 backdrop-blur-lg border-0 shadow-2xl">

                {/* ==================== STEP 1: ENTER EMAIL ==================== */}
                {step === "email" && (
                    <>
                         <div className="text-center mb-8">
                            <div className={`w-16 h-16 bg-gradient-to-br ${iconGradient} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                                <KeyRound className="w-8 h-8 text-white" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Forgot Password?</h2>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                                Enter your email and we'll send you a verification code
                            </p>
                        </div>

                        <form onSubmit={handleSendOtp} className="space-y-5">
                            {error && (
                                <div className="flex items-start gap-2.5 p-3 text-sm text-red-500 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 rounded-xl">
                                    <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-500 dark:text-red-400 mt-0.5" />
                                    <span>{error}</span>
                                </div>
                            )}
                            <div className="space-y-2">
                                <Label htmlFor="email" className="dark:text-gray-300">Email Address</Label>
                                <div className="relative group">
                                    <Mail className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 ${focusIconInput} transition-colors`} />
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder={isEmp ? "name@company.com" : "student@college.edu"}
                                        className={`pl-10 h-12 dark:bg-gray-700 dark:text-white dark:border-gray-600 focus:ring-4 ${focusRingInput} ${focusBorderInput} transition-all`}
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                </div>
                            </div>

                            <Button
                                type="submit"
                                disabled={loading}
                                className={`w-full h-12 bg-gradient-to-r ${gradient}`}
                            >
                                {loading ? "Sending..." : "Send Verification Code"}
                            </Button>
                        </form>

                        <div className="mt-6 text-center">
                            <button
                                onClick={() => onNavigate("login")}
                                className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 flex items-center justify-center gap-1 mx-auto"
                            >
                                <ArrowLeft className="w-4 h-4" /> Back to Login
                            </button>
                        </div>
                    </>
                )}

                {/* ==================== STEP 2: ENTER OTP ==================== */}
                {step === "otp" && (
                    <>
                        <div className="text-center mb-8">
                            <div className={`w-16 h-16 bg-gradient-to-br ${iconGradient} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                                <ShieldCheck className="w-8 h-8 text-white" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Enter verification code</h2>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">We sent a 6-digit code to</p>
                            <p className={`text-sm font-semibold ${accentText}`}>{email}</p>
                        </div>

                        {/* OTP Inline Error */}
                        {error && (
                            <div className="flex items-center gap-2 p-3 mb-6 text-sm text-red-500 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 rounded-xl">
                                <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-500 dark:text-red-400" />
                                <span>{error}</span>
                            </div>
                        )}

                        <div className="flex justify-center gap-3 mb-8">
                            {otp.map((digit, index) => (
                                <input
                                    key={index}
                                    ref={(el) => { inputRefs.current[index] = el; }}
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={6}
                                    value={digit}
                                    onChange={(e) => handleOtpChange(index, e.target.value)}
                                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                                    className={`w-12 h-14 text-center text-xl font-bold border-2 border-gray-200 dark:border-gray-600 rounded-xl 
                                        ${focusRing} outline-none transition-all
                                        bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-white dark:hover:bg-gray-600`}
                                    autoFocus={index === 0}
                                />
                            ))}
                        </div>

                        <Button
                            onClick={handleVerifyOtp}
                            disabled={otp.join("").length !== 6}
                            className={`w-full h-12 bg-gradient-to-r ${gradient} mb-4`}
                        >
                            Verify Code
                        </Button>

                        <div className="text-center">
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Didn't receive the code?{" "}
                                {resendCooldown > 0 ? (
                                    <span className="text-gray-400 dark:text-gray-500">Resend in {resendCooldown}s</span>
                                ) : (
                                    <button onClick={handleResendOtp} className={`${accentText} ${accentHover} font-semibold`}>
                                        Resend OTP
                                    </button>
                                )}
                            </p>
                        </div>

                        <div className="mt-6 text-center">
                            <button
                                onClick={() => { setStep("email"); setOtp(["", "", "", "", "", ""]); }}
                                className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                            >
                                ← Change email
                            </button>
                        </div>
                    </>
                )}

                {/* ==================== STEP 3: NEW PASSWORD ==================== */}
                {step === "newPassword" && (
                    <>
                        <div className="text-center mb-8">
                            <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <Lock className="w-8 h-8 text-white" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Set new password</h2>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                                Choose a strong password for your account
                            </p>
                        </div>

                        <form onSubmit={handleResetPassword} className="space-y-5">
                            {error && (
                                <div className="flex items-start gap-2.5 p-3 text-sm text-red-500 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 rounded-xl">
                                    <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-500 dark:text-red-400 mt-0.5" />
                                    <span>{error}</span>
                                </div>
                            )}
                            <div className="space-y-2">
                                <Label htmlFor="newPassword" className="dark:text-gray-300">New Password</Label>
                                <div className="relative group">
                                    <Lock className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 ${focusIconInput} transition-colors`} />
                                    <Input
                                        id="newPassword"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="••••••••"
                                        className={`pl-10 pr-10 h-12 dark:bg-gray-700 dark:text-white dark:border-gray-600 focus:ring-4 ${focusRingInput} ${focusBorderInput} transition-all`}
                                        required
                                        minLength={6}
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        onFocus={() => setIsPasswordFocused(true)}
                                        onBlur={() => setIsPasswordFocused(false)}
                                    />
                                    <button
                                      type="button"
                                      onClick={() => setShowPassword(!showPassword)}
                                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                                    >
                                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>

                                <AnimatePresence>
                                  {showStrengthPanel && (
                                    <motion.div
                                      initial={{ opacity: 0, height: 0, marginTop: 0 }}
                                      animate={{ opacity: 1, height: "auto", marginTop: 8 }}
                                      exit={{ opacity: 0, height: 0, marginTop: 0 }}
                                      transition={{ duration: 0.25, ease: "easeInOut" }}
                                      className="overflow-hidden space-y-3"
                                    >
                                      <div className="flex justify-between items-center text-xs ml-1">
                                        <span className="text-gray-500 dark:text-gray-400 font-medium">Password Strength</span>
                                        {newPassword.length > 0 && (
                                          <span className={`font-bold transition-colors ${textColorClass}`}>
                                            {label}
                                          </span>
                                        )}
                                      </div>

                                      <div className="flex gap-1.5 h-1.5 w-full">
                                        {[1, 2, 3, 4, 5].map((index) => {
                                          const isActive = newPassword.length > 0 && score >= index;
                                          return (
                                            <div
                                              key={index}
                                              className={`h-full flex-1 rounded-full transition-all duration-500 ${
                                                isActive ? colorClass : "bg-gray-200 dark:bg-gray-700"
                                              }`}
                                            />
                                          );
                                        })}
                                      </div>

                                      <div className="grid grid-cols-2 gap-2 p-3 rounded-2xl bg-gray-50/50 dark:bg-gray-900/30 border border-gray-100/50 dark:border-gray-800/30 text-xs">
                                        {criteria.map((item, idx) => (
                                          <div key={idx} className="flex items-center gap-2">
                                            <motion.div
                                              initial={false}
                                              animate={{
                                                scale: item.met ? 1 : 0.85,
                                              }}
                                              className="flex items-center justify-center"
                                            >
                                              {item.met ? (
                                                <Check className="w-3.5 h-3.5 text-green-500 stroke-[3]" />
                                              ) : (
                                                <div className="w-1.5 h-1.5 rounded-full bg-gray-400 dark:bg-gray-600 ml-1 mr-1" />
                                              )}
                                            </motion.div>
                                            <span
                                              className={`transition-colors duration-300 ${
                                                item.met
                                                  ? "text-green-600 dark:text-green-400 font-semibold"
                                                  : "text-gray-400 dark:text-gray-500"
                                              }`}
                                            >
                                              {item.label}
                                            </span>
                                          </div>
                                        ))}
                                      </div>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword" className="dark:text-gray-300">Confirm Password</Label>
                                <div className="relative group">
                                    <Lock className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 ${focusIconInput} transition-colors`} />
                                    <Input
                                        id="confirmPassword"
                                        type="password"
                                        placeholder="••••••••"
                                        className={`pl-10 h-12 dark:bg-gray-700 dark:text-white dark:border-gray-600 focus:ring-4 ${focusRingInput} ${focusBorderInput} transition-all`}
                                        required
                                        minLength={6}
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                    />
                                </div>
                            </div>

                            <Button
                                type="submit"
                                disabled={loading}
                                className="w-full h-12 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                            >
                                {loading ? "Resetting..." : "Reset Password"}
                            </Button>
                        </form>
                    </>
                )}

                {/* ==================== STEP 4: SUCCESS ==================== */}
                {step === "success" && (
                    <div className="text-center">
                        <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <span className="text-3xl">✅</span>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Password Reset!</h2>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-8">
                            Your password has been updated successfully. You can now sign in with your new password.
                        </p>
                        <Button
                            onClick={() => onNavigate("login")}
                            className={`w-full h-12 bg-gradient-to-r ${gradient}`}
                        >
                            Go to Login
                        </Button>
                    </div>
                )}
            </Card>
        </div>
    );
}
