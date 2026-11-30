import { getCurrencySymbol } from "../../utils/currency";
import { useState, useEffect } from 'react';
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Progress } from "./ui/progress";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Target,
  Plus,
  TrendingUp,
  DollarSign,
  Trash2,
  Edit2,
  X,
  Landmark, Briefcase, GraduationCap, Home, Car, Gem, 
  HeartPulse, Laptop, Building, Plane, Shield, Wallet, 
  Coins, BarChart3, Rocket, ShoppingCart, Globe, Wrench, 
  Smartphone, Camera, Palette, BookOpen, Sparkles, Gamepad2
} from "lucide-react";
import { CustomModal } from "./ui/CustomModal";

const iconMapping: Record<string, any> = {
  Landmark, Briefcase, GraduationCap, Home, Car, Gem,
  HeartPulse, Laptop, Building, Plane, Shield, Wallet,
  Coins, BarChart3, Rocket, ShoppingCart, Globe, Wrench,
  Smartphone, Camera, Palette, BookOpen, Target, Gamepad2
};

const professionalIcons = [
  'Landmark', 'Briefcase', 'GraduationCap', 'Home', 'Car', 'Gem',
  'HeartPulse', 'Laptop', 'Building', 'Plane', 'Shield', 'Wallet',
  'Coins', 'BarChart3', 'Rocket', 'ShoppingCart', 'Globe', 'Wrench',
  'Smartphone', 'Camera', 'Palette', 'BookOpen'
];

const renderIcon = (iconName: string, className: string = "w-8 h-8") => {
  if (iconName && !iconMapping[iconName]) {
     // Fallback for old emojis in database
     return <span className={className} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1em' }}>{iconName}</span>;
  }
  const IconCmp = iconMapping[iconName] || Target;
  return <IconCmp className={className} />;
};

// Import services
import { getSavingsGoals, addSavingsGoal, updateSavingsGoal, deleteSavingsGoal, categorizeGoalIcon, getMonthlySavingsStats, sweepBudgetToGoal, setPrimarySavingsGoal, checkBudgetRollover } from "../../api/services";
import { useAppData } from "../../context/AppDataContext";

interface SavingsPageProps {
  userMode?: string;
}

export function SavingsPage({ userMode = 'student' }: SavingsPageProps) {
  const isEmployee = userMode === 'employee';
  const accentGradient = isEmployee ? 'from-blue-600 to-cyan-600' : 'from-[var(--accent-primary)] to-[var(--accent-hover)]';
  const accentBg = isEmployee ? 'bg-blue-100 dark:bg-blue-900' : 'bg-accent-glow-subtle dark:bg-accent-glow-subtle';
  const accentBorder = isEmployee ? 'border-blue-300 dark:border-blue-700' : 'border-accent-glow-subtle dark:border-accent-glow-subtle';
  const motivBg = isEmployee
    ? 'from-blue-100 to-cyan-100 dark:from-blue-900/30 dark:to-cyan-900/30 border-blue-200 dark:border-blue-800'
    : 'from-[var(--accent-from)]/15 to-[var(--accent-to)]/10 border-accent-glow-subtle';
  const motivText = isEmployee ? 'text-blue-900 dark:text-blue-200' : 'text-[var(--accent-primary)]';
  const newGoalHover = isEmployee
    ? 'hover:border-blue-500 dark:hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-blue-900/20'
    : 'hover:border-[var(--accent-primary)] dark:hover:border-[var(--accent-primary)] hover:bg-accent-glow-subtle/50 dark:hover:bg-accent-glow-subtle';
  const newGoalIconBg = isEmployee ? 'bg-blue-100 dark:bg-blue-900/30' : 'bg-accent-glow-subtle';
  const newGoalIconColor = isEmployee ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--accent-primary)]';

  const {
    savingsGoals: cachedGoals,
    isHydrated,
    addGoal: ctxAddGoal,
    updateGoal: ctxUpdateGoal,
    deleteGoal: ctxDeleteGoal,
    contributeToGoal: ctxContributeToGoal,
  } = useAppData();

  const [goals, setGoals] = useState<any[]>(() => (isHydrated ? cachedGoals : []));
  const [loading, setLoading] = useState(!isHydrated);

  // Filter States
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  // Stats State
  const [monthlyStats, setMonthlyStats] = useState({
    totalSaved: 0,
    unspentBudget: 0,
    totalBudget: 0,
    totalExpense: 0
  });

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showContributeModal, setShowContributeModal] = useState<string | null>(null);

  // ✅ Modal State
  const [modalConfig, setModalConfig] = useState<{
    title: string;
    description: string;
    type: "success" | "error" | "warning" | "info" | "question";
    onConfirm?: () => void;
    showConfirm?: boolean;
    confirmText?: string;
  }>({
    title: "",
    description: "",
    type: "info",
    showConfirm: true,
  });
  const [isModalOpen, setIsModalOpen] = useState(false);

  const showAlert = (title: string, description: string, type: any = "success") => {
    setModalConfig({ title, description, type, showConfirm: false });
    setIsModalOpen(true);
  };

  const showConfirmation = (title: string, description: string, onConfirm: () => void, type: any = "warning", confirmText: string = "Confirm") => {
    setModalConfig({ title, description, type, onConfirm, showConfirm: true, confirmText });
    setIsModalOpen(true);
  };

  // Forms
  const [contributeAmount, setContributeAmount] = useState('');
  const [newName, setNewName] = useState("");
  const [newTarget, setNewTarget] = useState("");
  const [newEmoji, setNewEmoji] = useState("Target");
  const [newPriorityWeight, setNewPriorityWeight] = useState("100");

  // Edit Form States
  const [editGoalId, setEditGoalId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editTarget, setEditTarget] = useState("");
  const [editEmoji, setEditEmoji] = useState("Target");
  const [editPriorityWeight, setEditPriorityWeight] = useState("100");

  const [isCategorizing, setIsCategorizing] = useState(false);
  const [lastCategorizedName, setLastCategorizedName] = useState("");

  // AI Auto-categorization for New Goal
  useEffect(() => {
    if (!showAddModal || newName.length < 3 || newName === lastCategorizedName) return;

    const timer = setTimeout(async () => {
      try {
        setIsCategorizing(true);
        const res = await categorizeGoalIcon(newName);
        if (res && res.icon) {
          setNewEmoji(res.icon);
          setLastCategorizedName(newName);
        }
      } catch (err) {
        console.error("Auto-categorization failed:", err);
      } finally {
        setIsCategorizing(false);
      }
    }, 1000); // 1s debounce

    return () => clearTimeout(timer);
  }, [newName, showAddModal]);

  // AI Auto-categorization for Edit Goal
  useEffect(() => {
    if (!editGoalId || editName.length < 3 || editName === lastCategorizedName) return;

    const timer = setTimeout(async () => {
      try {
        setIsCategorizing(true);
        const res = await categorizeGoalIcon(editName);
        if (res && res.icon) {
          setEditEmoji(res.icon);
          setLastCategorizedName(editName);
        }
      } catch (err) {
        console.error("Auto-categorization failed:", err);
      } finally {
        setIsCategorizing(false);
      }
    }, 1000); // 1s debounce

    return () => clearTimeout(timer);
  }, [editName, editGoalId]);

  const handleOpenEdit = (goal: any) => {
    setEditGoalId(goal._id || goal.id);
    setEditName(goal.name);
    setEditTarget(String(goal.targetAmount));
    setEditEmoji(goal.emoji || "Target");
    setEditPriorityWeight(String(goal.priorityWeight ?? 100));
  };

  const handleUpdateGoal = async () => {
    if (!editName || !editTarget) return showAlert("Wait!", "Please fill in name and target", "warning");
    try {
      await ctxUpdateGoal(editGoalId!, {
        name: editName,
        targetAmount: Number(editTarget),
        emoji: editEmoji,
        priorityWeight: Number(editPriorityWeight) || 100
      });
      setEditGoalId(null);
      showAlert("Success", "Goal updated successfully!", "success");
    } catch (error: any) {
      showAlert("Error", error?.response?.data?.message || "Failed to update goal", "error");
    }
  };

  const handleSetPrimary = async (goalId: string, currentIsPrimary: boolean) => {
    try {
      if (currentIsPrimary) {
        // Toggle off
        await ctxUpdateGoal(goalId, { isPrimary: false });
      } else {
        await setPrimarySavingsGoal(goalId);
        // Refresh local cache representation
        ctxUpdateGoal(goalId, { isPrimary: true });
      }
      showAlert("Auto-Rollover Target", currentIsPrimary ? "Removed auto-rollover priority." : "Goal set as your primary Auto-Rollover Target!", "success");
    } catch (err: any) {
      showAlert("Error", err?.response?.data?.message || "Failed to update rollover target", "error");
    }
  };

  const loadGoals = async () => {
    if (isHydrated) {
      setGoals(cachedGoals);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const res = await getSavingsGoals();
      setGoals(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error("Failed to load savings goals", error);
      setGoals([]);
    } finally {
      setLoading(false);
    }
  };

  const loadMonthlyStats = async () => {
    try {
      const res = await getMonthlySavingsStats(selectedMonth, selectedYear);
      setMonthlyStats(res.data);
    } catch (error) {
      console.error("Failed to load stats", error);
    }
  };

  useEffect(() => {
    if (isHydrated) {
      setGoals(cachedGoals);
      setLoading(false);
    } else {
      loadGoals();
    }
    loadMonthlyStats();
  }, [selectedMonth, selectedYear, isHydrated, cachedGoals]);

  const totalSaved = goals.reduce((sum, g) => sum + (Number(g.currentAmount || g.savedAmount) || 0), 0);
  const totalTarget = goals.reduce((sum, g) => sum + (Number(g.targetAmount) || 0), 0);

  const handleContribute = async (goalId: string) => {
    const amount = parseFloat(contributeAmount);
    const goal = goals.find(g => (g._id || g.id) === goalId);

    if (amount > 0 && goal) {
      try {
        await ctxContributeToGoal(goalId, amount);
        setContributeAmount('');
        setShowContributeModal(null);
        showAlert("Success", `Contributed ${getCurrencySymbol()}${amount.toLocaleString()} to ${goal.name || 'goal'}!`, "success");
      } catch (error: any) {
        showAlert("Error", error?.response?.data?.message || "Failed to update savings goal", "error");
      }
    }
  };

  const handleCreateGoal = async () => {
    if (!newName || !newTarget) return showAlert("Wait!", "Please fill in name and target", "warning");
    try {
      await ctxAddGoal({
        name: newName,
        targetAmount: Number(newTarget),
        currentAmount: 0,
        emoji: newEmoji,
        priorityWeight: Number(newPriorityWeight) || 100
      });
      setNewName("");
      setNewTarget("");
      setNewEmoji("Target");
      setNewPriorityWeight("100");
      setShowAddModal(false);
    } catch (error: any) {
      showAlert("Error", error?.response?.data?.message || "Failed to create goal", "error");
    }
  };

  const handleDelete = (id: string) => {
    showConfirmation(
      "Delete Goal?",
      "Are you sure you want to delete this savings goal? This action cannot be undone.",
      async () => {
        try {
          await ctxDeleteGoal(id);
        } catch (error) {
          console.error("Failed to delete goal");
        }
      },
      "error",
      "Delete Goal"
    );
  };

  const handleSweep = async (goalId?: string) => {
    if (monthlyStats.unspentBudget <= 0) {
      showAlert("Notice", "There is no unspent budget to sweep this month.", "info");
      return;
    }
    
    showConfirmation(
      "Sweep Unspent Budget?",
      `Are you sure you want to distribute ${getCurrencySymbol()}${monthlyStats.unspentBudget} proportionally to your savings goals?`,
      async () => {
        try {
          await sweepBudgetToGoal(goalId, monthlyStats.unspentBudget);
          loadGoals();
          loadMonthlyStats();
          showAlert("Success", "Budget successfully swept to savings!", "success");
        } catch (error) {
          showAlert("Error", "Failed to sweep budget", "error");
        }
      },
      "info",
      "Sweep Budget"
    );
  };

  return (
    <div className="space-y-6">
      {/* Header and Filter */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold dark:text-white">Savings Goals</h2>
          <p className="text-gray-500 dark:text-gray-400">Track and manage your financial milestones</p>
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <select 
            value={selectedMonth} 
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="p-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 dark:text-white"
          >
            {months.map((m, i) => (
              <option key={m} value={i + 1}>{m}</option>
            ))}
          </select>
          <select 
            value={selectedYear} 
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="p-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 dark:text-white"
          >
            {[...Array(5)].map((_, i) => (
              <option key={i} value={new Date().getFullYear() - i}>{new Date().getFullYear() - i}</option>
            ))}
          </select>
          <Button
            onClick={() => setShowAddModal(true)}
            className={`w-full md:w-auto bg-gradient-to-r ${accentGradient} text-white shadow-lg shadow-blue-500/25`}
          >
            <Plus className="w-5 h-5 mr-2" />
            New Goal
          </Button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className={`p-6 bg-gradient-to-br ${motivBg} border-0 shadow-lg relative overflow-hidden group`}>
          <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 dark:bg-white/5 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110" />
          <div className="relative z-10">
            <h3 className={`font-semibold ${motivText} opacity-90`}>Saved This Month</h3>
            <p className={`text-4xl font-bold ${motivText} mt-2`}>
              {getCurrencySymbol()}{monthlyStats.totalSaved.toLocaleString()}
            </p>
          </div>
        </Card>

        <Card className={`p-6 bg-gradient-to-br ${motivBg} border-0 shadow-lg relative overflow-hidden group`}>
          <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 dark:bg-white/5 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110" />
          <div className="relative z-10 flex justify-between items-end">
            <div>
              <h3 className={`font-semibold ${motivText} opacity-90`}>Unspent Budget</h3>
              <p className={`text-4xl font-bold ${motivText} mt-2`}>
                {getCurrencySymbol()}{monthlyStats.unspentBudget.toLocaleString()}
              </p>
            </div>
            {monthlyStats.unspentBudget > 0 && goals.length > 0 && (
              <Button 
                size="sm" 
                onClick={() => handleSweep()} 
                className="bg-white/20 hover:bg-white/30 text-blue-900 dark:text-blue-100"
              >
                Sweep to Goal
              </Button>
            )}
          </div>
        </Card>
      </div>

      {/* Savings Goals Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {loading ? (
          <p className="text-gray-500 dark:text-gray-400 col-span-2 text-center py-8">Loading goals...</p>
        ) : goals.map((goal) => {
          const current = Number(goal.currentAmount) || 0;
          const target = Number(goal.targetAmount) || 1;
          const percentage = Math.min((current / target) * 100, 100);
          const remaining = Math.max(target - current, 0);

          return (
            <Card key={goal._id || goal.id} className="p-6 bg-white/80 dark:bg-gray-800 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all relative group dark:text-white">

              <div className="absolute top-4 right-4 flex gap-2">
                <button
                  onClick={() => handleOpenEdit(goal)}
                  className="text-gray-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors"
                  title="Edit Goal"
                >
                  <Edit2 className="w-5 h-5" />
                </button>
                <button
                  onClick={() => handleDelete(goal._id || goal.id)}
                  className="text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                  title="Delete Goal"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-14 h-14 ${accentBg} rounded-2xl flex items-center justify-center text-gray-700 dark:text-gray-200`}>
                    {renderIcon(goal.emoji || "Target", "w-8 h-8")}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-900 dark:text-white text-lg">{goal.name}</h3>
                      {goal.isPrimary && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-700">
                          Auto-Rollover Target
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {getCurrencySymbol()}{current.toLocaleString()} saved • {goal.priorityWeight ?? 100}% Priority
                    </p>
                  </div>
                </div>
              </div>

              {/* Auto-Rollover Target Selector Toggle */}
              <div className="mb-4 pt-1 flex items-center justify-between border-t border-gray-100 dark:border-gray-700/60 text-xs">
                <span className="text-gray-500 dark:text-gray-400">Surplus Rollover</span>
                <button
                  type="button"
                  onClick={() => handleSetPrimary(goal._id || goal.id, goal.isPrimary)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-medium transition-all ${
                    goal.isPrimary
                      ? "bg-emerald-500 text-white shadow-xs"
                      : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                  }`}
                  title="Designate this goal to receive unspent monthly budget surplus"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {goal.isPrimary ? "Active Rollover Target" : "Set as Rollover Target"}
                </button>
              </div>

              <div className="space-y-3 mb-4">
                <Progress
                  value={percentage}
                  className="h-3 bg-gray-100 dark:bg-gray-700 [&>div]:bg-gradient-to-r [&>div]:from-green-500 [&>div]:to-teal-500"
                />
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Current: {getCurrencySymbol()}{current.toLocaleString()} ({Math.round(percentage)}%)</span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    Target: {getCurrencySymbol()}{target.toLocaleString()}
                  </span>
                </div>
              </div>

              {percentage < 100 ? (
                <>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                    {getCurrencySymbol()}{remaining.toLocaleString()} left to reach your goal! 🎯
                  </p>
                  <Button
                    onClick={() => setShowContributeModal(goal._id || goal.id)}
                    className="w-full bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Money
                  </Button>
                </>
              ) : (
                <div className="text-center py-3">
                  <p className="text-green-600 dark:text-green-400 font-semibold text-lg">🎉 Goal Achieved!</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Congratulations on reaching your target!</p>
                </div>
              )}
            </Card>
          );
        })}

        {/* Add New Goal Card */}
        <Card id="tutorial-savings-add" className={`p-6 bg-white/60 dark:bg-gray-800/50 backdrop-blur-sm border-2 border-dashed border-gray-300 dark:border-gray-600 ${newGoalHover} transition-all cursor-pointer`}>
          <button
            onClick={() => setShowAddModal(true)}
            className="w-full h-full flex flex-col items-center justify-center gap-3 min-h-[200px]"
          >
            <div className={`w-16 h-16 ${newGoalIconBg} rounded-2xl flex items-center justify-center`}>
              <Plus className={`w-8 h-8 ${newGoalIconColor}`} />
            </div>
            <div className="text-center">
              <p className="font-semibold text-gray-900 dark:text-white">Create New Goal</p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Start saving for something special</p>
            </div>
          </button>
        </Card>
      </div>

      {/* Contribute Modal */}
      {showContributeModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md bg-white dark:bg-gray-800 p-6 dark:text-white">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold">Add Money to Goal</h3>
              <Button variant="ghost" size="sm" onClick={() => setShowContributeModal(null)} className="dark:text-gray-400">
                <X className="w-5 h-5" />
              </Button>
            </div>

            {(() => {
              const goal = goals.find(g => (g._id || g.id) === showContributeModal);
              if (!goal) return null;

              return (
                <div className="space-y-6">
                  <div className="text-center">
                    <div className="flex justify-center mb-4">
                      <div className={`w-20 h-20 ${accentBg} rounded-[2rem] flex items-center justify-center text-gray-700 dark:text-gray-200`}>
                        {renderIcon(goal.emoji || "Target", "w-10 h-10")}
                      </div>
                    </div>
                    <h4 className="font-semibold text-lg">{goal.name}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      Current: {getCurrencySymbol()}{(Number(goal.currentAmount) || 0).toLocaleString()} / {getCurrencySymbol()}{(Number(goal.targetAmount) || 0).toLocaleString()}
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="amount" className="dark:text-gray-300">Amount to Add ({getCurrencySymbol()})</Label>
                    <div className="relative mt-2">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <Input
                        id="amount"
                        type="number"
                        placeholder="0"
                        value={contributeAmount}
                        onChange={(e) => setContributeAmount(e.target.value)}
                        className="pl-10 text-xl h-14 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button
                      onClick={() => handleContribute(goal._id || goal.id)}
                      className="flex-1 bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white"
                    >
                      Add to Goal
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setShowContributeModal(null)}
                      className="dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              );
            })()}
          </Card>
        </div>
      )}

      {/* Add Goal Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-lg bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-slate-700/60 rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden my-auto text-gray-900 dark:text-white">
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-slate-800 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className={`w-9 h-9 rounded-xl ${accentBg} flex items-center justify-center`}>
                  <Target className={`w-5 h-5 ${motivText}`} />
                </div>
                <div>
                  <h3 className="text-lg font-bold">Create Savings Goal</h3>
                  <p className="text-xs text-gray-500 dark:text-slate-400">Set a target and track your savings</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-white rounded-xl h-8 w-8 p-0"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            {/* Scrollable Form Body */}
            <div className="p-5 overflow-y-auto space-y-4 text-left custom-scrollbar">
              <div>
                <Label className="text-sm font-medium text-gray-700 dark:text-slate-300">Goal Name</Label>
                <Input
                  placeholder="e.g., New Laptop, Emergency Fund"
                  className="mt-1.5 h-10 rounded-xl bg-gray-50 dark:bg-slate-800/80 border-gray-200 dark:border-slate-700 dark:text-white focus:ring-2 focus:ring-blue-500/20"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                />
              </div>

              <div>
                <Label className="text-sm font-medium text-gray-700 dark:text-slate-300">Target Amount ({getCurrencySymbol()})</Label>
                <div className="relative mt-1.5">
                  <Input
                    type="number"
                    placeholder="0"
                    className="h-10 rounded-xl bg-gray-50 dark:bg-slate-800/80 border-gray-200 dark:border-slate-700 dark:text-white"
                    value={newTarget}
                    onChange={(e) => setNewTarget(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <Label className="text-sm font-medium text-gray-700 dark:text-slate-300">Select Icon</Label>
                  {isCategorizing && (
                    <span className="text-xs text-blue-500 dark:text-blue-400 flex items-center gap-1 animate-pulse font-medium">
                      <Sparkles className="w-3.5 h-3.5" /> AI Suggesting...
                    </span>
                  )}
                </div>
                {/* Compact scrollable icon selector */}
                <div className="grid grid-cols-6 sm:grid-cols-7 gap-2 p-2.5 max-h-[140px] overflow-y-auto rounded-xl bg-gray-50 dark:bg-slate-900/60 border border-gray-200 dark:border-slate-800 custom-scrollbar">
                  {professionalIcons.map((iconName) => (
                    <button
                      key={iconName}
                      type="button"
                      onClick={() => setNewEmoji(iconName)}
                      className={`p-2.5 rounded-xl transition-all flex items-center justify-center ${
                        newEmoji === iconName
                          ? `${accentBg} border-2 ${accentBorder} text-blue-600 dark:text-blue-400 shadow-sm scale-105`
                          : "text-gray-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-white border border-transparent"
                      }`}
                      title={iconName}
                    >
                      {renderIcon(iconName, "w-5 h-5")}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <Label className="text-sm font-medium text-gray-700 dark:text-slate-300">Priority Weight (%)</Label>
                  <span className="text-xs text-gray-400 dark:text-slate-500 font-mono">{newPriorityWeight || "0"}%</span>
                </div>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder="e.g. 100"
                    className="h-10 rounded-xl bg-gray-50 dark:bg-slate-800/80 border-gray-200 dark:border-slate-700 dark:text-white"
                    value={newPriorityWeight}
                    onChange={(e) => setNewPriorityWeight(e.target.value)}
                  />
                  <Button
                    variant="outline"
                    type="button"
                    onClick={() => setNewPriorityWeight("0")}
                    className="h-10 px-3 text-xs rounded-xl border-gray-200 dark:border-slate-700 hover:bg-gray-100 dark:hover:bg-slate-800"
                  >
                    Set Later
                  </Button>
                </div>
                <p className="text-[11px] text-gray-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                  If you have multiple goals, this determines the percentage of unspent budget it receives during monthly rollover.
                </p>
              </div>
            </div>

            {/* Sticky / Dedicated Footer */}
            <div className="p-4 sm:p-5 border-t border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-900/50 flex items-center justify-end gap-3 shrink-0">
              <Button
                variant="outline"
                type="button"
                onClick={() => setShowAddModal(false)}
                className="h-10 px-4 rounded-xl border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800"
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateGoal}
                className={`h-10 px-5 rounded-xl bg-gradient-to-r ${accentGradient} text-white font-medium shadow-md shadow-blue-500/20`}
              >
                Create Goal
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Goal Modal */}
      {editGoalId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-lg bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-slate-700/60 rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden my-auto text-gray-900 dark:text-white">
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-slate-800 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className={`w-9 h-9 rounded-xl ${accentBg} flex items-center justify-center`}>
                  <Edit2 className={`w-5 h-5 ${motivText}`} />
                </div>
                <div>
                  <h3 className="text-lg font-bold">Edit Savings Goal</h3>
                  <p className="text-xs text-gray-500 dark:text-slate-400">Update goal parameters and priority</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setEditGoalId(null)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-white rounded-xl h-8 w-8 p-0"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            {/* Scrollable Form Body */}
            <div className="p-5 overflow-y-auto space-y-4 text-left custom-scrollbar">
              <div>
                <Label className="text-sm font-medium text-gray-700 dark:text-slate-300">Goal Name</Label>
                <Input
                  placeholder="e.g., New Laptop, Emergency Fund"
                  className="mt-1.5 h-10 rounded-xl bg-gray-50 dark:bg-slate-800/80 border-gray-200 dark:border-slate-700 dark:text-white"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                />
              </div>

              <div>
                <Label className="text-sm font-medium text-gray-700 dark:text-slate-300">Target Amount ({getCurrencySymbol()})</Label>
                <div className="relative mt-1.5">
                  <Input
                    type="number"
                    placeholder="0"
                    className="h-10 rounded-xl bg-gray-50 dark:bg-slate-800/80 border-gray-200 dark:border-slate-700 dark:text-white"
                    value={editTarget}
                    onChange={(e) => setEditTarget(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <Label className="text-sm font-medium text-gray-700 dark:text-slate-300">Select Icon</Label>
                  {isCategorizing && (
                    <span className="text-xs text-blue-500 dark:text-blue-400 flex items-center gap-1 animate-pulse font-medium">
                      <Sparkles className="w-3.5 h-3.5" /> AI Suggesting...
                    </span>
                  )}
                </div>
                {/* Compact scrollable icon selector */}
                <div className="grid grid-cols-6 sm:grid-cols-7 gap-2 p-2.5 max-h-[140px] overflow-y-auto rounded-xl bg-gray-50 dark:bg-slate-900/60 border border-gray-200 dark:border-slate-800 custom-scrollbar">
                  {professionalIcons.map((iconName) => (
                    <button
                      key={iconName}
                      type="button"
                      onClick={() => setEditEmoji(iconName)}
                      className={`p-2.5 rounded-xl transition-all flex items-center justify-center ${
                        editEmoji === iconName
                          ? `${accentBg} border-2 ${accentBorder} text-blue-600 dark:text-blue-400 shadow-sm scale-105`
                          : "text-gray-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-white border border-transparent"
                      }`}
                      title={iconName}
                    >
                      {renderIcon(iconName, "w-5 h-5")}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <Label className="text-sm font-medium text-gray-700 dark:text-slate-300">Priority Weight (%)</Label>
                  <span className="text-xs text-gray-400 dark:text-slate-500 font-mono">{editPriorityWeight || "0"}%</span>
                </div>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder="e.g. 100"
                    className="h-10 rounded-xl bg-gray-50 dark:bg-slate-800/80 border-gray-200 dark:border-slate-700 dark:text-white"
                    value={editPriorityWeight}
                    onChange={(e) => setEditPriorityWeight(e.target.value)}
                  />
                  <Button
                    variant="outline"
                    type="button"
                    onClick={() => setEditPriorityWeight("0")}
                    className="h-10 px-3 text-xs rounded-xl border-gray-200 dark:border-slate-700 hover:bg-gray-100 dark:hover:bg-slate-800"
                  >
                    Set Later
                  </Button>
                </div>
                <p className="text-[11px] text-gray-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                  Determines the percentage of unspent budget this goal automatically receives.
                </p>
              </div>
            </div>

            {/* Sticky / Dedicated Footer */}
            <div className="p-4 sm:p-5 border-t border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-900/50 flex items-center justify-end gap-3 shrink-0">
              <Button
                variant="outline"
                type="button"
                onClick={() => setEditGoalId(null)}
                className="h-10 px-4 rounded-xl border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800"
              >
                Cancel
              </Button>
              <Button
                onClick={handleUpdateGoal}
                className={`h-10 px-5 rounded-xl bg-gradient-to-r ${accentGradient} text-white font-medium shadow-md shadow-blue-500/20`}
              >
                Update Goal
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ✅ Premium Modal */}
      <CustomModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={modalConfig.onConfirm}
        title={modalConfig.title}
        description={modalConfig.description}
        type={modalConfig.type}
        showConfirm={modalConfig.showConfirm}
        confirmText={modalConfig.confirmText}
      />
    </div>
  );
}