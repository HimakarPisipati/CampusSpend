import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import {
  getTransactions,
  addTransaction as apiAddTransaction,
  updateTransaction as apiUpdateTransaction,
  deleteTransaction as apiDeleteTransaction,
  getBudgets,
  addBudget as apiAddBudget,
  updateBudget as apiUpdateBudget,
  deleteBudget as apiDeleteBudget,
  getSavingsGoals,
  addSavingsGoal as apiAddSavingsGoal,
  updateSavingsGoal as apiUpdateSavingsGoal,
  deleteSavingsGoal as apiDeleteSavingsGoal,
  getUserProfile,
  getDues,
  getSalaries,
  getReminders,
  getMonthlySavingsStats,
} from "../api/services";

export interface Transaction {
  _id?: string;
  id?: string;
  title?: string;
  description?: string;
  amount: number;
  type: "income" | "expense";
  category: string;
  date: string;
  paymentMethod?: string;
  notes?: string;
  [key: string]: any;
}

export interface Budget {
  _id?: string;
  id?: string;
  category: string;
  limit?: number;
  amount?: number;
  spent?: number;
  period?: string;
  alertThreshold?: number;
  [key: string]: any;
}

export interface SavingsGoal {
  _id?: string;
  id?: string;
  title?: string;
  name?: string;
  targetAmount: number;
  currentAmount: number;
  savedAmount?: number;
  targetDate?: string;
  category?: string;
  icon?: string;
  color?: string;
  isPrimary?: boolean;
  isCompleted?: boolean;
  [key: string]: any;
}

export interface AppDataContextType {
  // Data cache
  transactions: Transaction[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  dues: any[];
  salaries: any[];
  reminders: any[];
  userProfile: any;
  totalBudget: number;

  // Hydration & Loading state
  isHydrated: boolean;
  isLoading: boolean;
  loadingProgress: number; // 0 - 100
  loadingStatus: string;
  isPreloading: boolean;

  // Manual & automatic preloading
  preloadAllData: (force?: boolean) => Promise<void>;
  refreshAllData: () => Promise<void>;
  resetAppData: () => void;

  // Instant / Optimistic Transaction mutations
  addTransaction: (tx: any) => Promise<any>;
  updateTransaction: (id: string, tx: any) => Promise<any>;
  deleteTransaction: (id: string) => Promise<any>;

  // Instant / Optimistic Budget mutations
  addBudget: (b: any) => Promise<any>;
  updateBudget: (id: string, b: any) => Promise<any>;
  deleteBudget: (id: string) => Promise<any>;

  // Instant / Optimistic Savings mutations
  addGoal: (g: any) => Promise<any>;
  updateGoal: (id: string, g: any) => Promise<any>;
  deleteGoal: (id: string) => Promise<any>;
  contributeToGoal: (id: string, amount: number) => Promise<any>;

  // Dues mutations
  setDues: React.Dispatch<React.SetStateAction<any[]>>;
  setUserProfile: React.Dispatch<React.SetStateAction<any>>;
}

const AppDataContext = createContext<AppDataContextType | undefined>(undefined);

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([]);
  const [dues, setDues] = useState<any[]>([]);
  const [salaries, setSalaries] = useState<any[]>([]);
  const [reminders, setReminders] = useState<any[]>([]);
  const [userProfile, setUserProfile] = useState<any>(null);

  const [isHydrated, setIsHydrated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isPreloading, setIsPreloading] = useState<boolean>(false);
  const [loadingProgress, setLoadingProgress] = useState<number>(0);
  const [loadingStatus, setLoadingStatus] = useState<string>("Initializing...");

  const preloadingRef = useRef<boolean>(false);

  // Calculate total budget automatically from cached budgets
  const totalBudget = React.useMemo(() => {
    if (!budgets || budgets.length === 0) return 0;
    const globalBudget = budgets.find((b: any) => b.category?.toLowerCase() === "general");
    if (globalBudget) {
      return Number(globalBudget.amount) || Number(globalBudget.limit) || 0;
    }
    return budgets.reduce((sum: number, b: any) => sum + (Number(b.amount) || Number(b.limit) || 0), 0);
  }, [budgets]);

  // Reset cached state cleanly on logout
  const resetAppData = useCallback(() => {
    preloadingRef.current = false;
    setTransactions([]);
    setBudgets([]);
    setSavingsGoals([]);
    setDues([]);
    setSalaries([]);
    setReminders([]);
    setUserProfile(null);
    setIsHydrated(false);
    setIsLoading(false);
    setIsPreloading(false);
    setLoadingProgress(0);
    setLoadingStatus("Initializing...");
  }, []);

  // Main parallel data preloader with real milestone-driven progress (0 -> 100)
  const preloadAllData = useCallback(async (force = false) => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoadingProgress(0);
      setIsHydrated(false);
      return;
    }

    if (preloadingRef.current && !force) return;
    if (isHydrated && !force) return;

    preloadingRef.current = true;
    setLoadingProgress(0);
    setLoadingStatus("Initializing session...");
    setIsPreloading(true);
    setIsLoading(true);

    try {
      // Allow initial 0% frame to paint before advancing
      await new Promise((r) => setTimeout(r, 40));

      // Step 1: 15% - Session Authentication
      setLoadingProgress(15);
      setLoadingStatus("Authenticating session...");

      try {
        const profileRes = await getUserProfile();
        if (profileRes?.data) {
          setUserProfile(profileRes.data);
          try {
            const existing = JSON.parse(localStorage.getItem("user") || "{}");
            localStorage.setItem("user", JSON.stringify({ ...existing, ...profileRes.data }));
          } catch (_) {}
        }
      } catch (_) {
        // Proceed with cached localStorage user if profile check fails
      }

      // Step 2: 30% - Financial Accounts & Setup
      setLoadingProgress(30);
      setLoadingStatus("Loading financial accounts...");

      const isEmployee = localStorage.getItem("userMode") === "employee";

      // Advance smoothly from 30% -> 90% as each parallel call settles
      let settledCount = 0;
      const trackStep = <T,>(promise: Promise<T>, nextStatus: string): Promise<T> =>
        promise.finally(() => {
          settledCount += 1;
          const stepPct = Math.min(90, 30 + settledCount * 12);
          setLoadingProgress((prev) => Math.max(prev, stepPct));
          setLoadingStatus(nextStatus);
        });

      const [transRes, budgetRes, savingsRes, duesRes, remindersRes, salaryRes] = await Promise.allSettled([
        trackStep(getTransactions(), "Syncing transactions..."),
        trackStep(getBudgets(), "Syncing monthly budgets..."),
        trackStep(getSavingsGoals(), "Calculating savings and goals..."),
        trackStep(getDues(), "Loading dues and reminders..."),
        trackStep(getReminders(), "Finalizing workspace..."),
        isEmployee ? getSalaries() : Promise.resolve({ data: [] }),
      ]);

      // Set transactions
      if (transRes.status === "fulfilled" && transRes.value?.data) {
        const transList = Array.isArray(transRes.value.data) ? transRes.value.data : [];
        const sorted = transList.sort(
          (a: any, b: any) => new Date(b.date || b.createdAt || 0).getTime() - new Date(a.date || a.createdAt || 0).getTime()
        );
        setTransactions(sorted);
      }

      // Set budgets
      if (budgetRes.status === "fulfilled" && budgetRes.value?.data) {
        const bList = Array.isArray(budgetRes.value.data) ? budgetRes.value.data : [];
        setBudgets(bList);
      }

      // Set savings goals
      if (savingsRes.status === "fulfilled" && savingsRes.value?.data) {
        const sList = Array.isArray(savingsRes.value.data) ? savingsRes.value.data : [];
        setSavingsGoals(sList);
      }

      if (duesRes.status === "fulfilled" && duesRes.value?.data) {
        setDues(Array.isArray(duesRes.value.data) ? duesRes.value.data : []);
      }

      if (remindersRes.status === "fulfilled" && remindersRes.value?.data) {
        setReminders(Array.isArray(remindersRes.value.data) ? remindersRes.value.data : []);
      }

      if (salaryRes.status === "fulfilled" && (salaryRes.value as any)?.data) {
        setSalaries(Array.isArray((salaryRes.value as any).data) ? (salaryRes.value as any).data : []);
      }

      // Final Step: 100% - Ready!
      setLoadingProgress(100);
      setLoadingStatus("Ready!");
      await new Promise((r) => setTimeout(r, 150));

      setIsHydrated(true);
    } catch (err) {
      console.error("AppDataContext: Preload encountered error:", err);
      setLoadingProgress(100);
      setLoadingStatus("Ready!");
      setIsHydrated(true);
    } finally {
      setIsLoading(false);
      setIsPreloading(false);
      preloadingRef.current = false;
    }
  }, [isHydrated]);

  // Silent background refresh (without full preloader screen)
  const refreshAllData = useCallback(async () => {
    try {
      const isEmployee = localStorage.getItem("userMode") === "employee";
      const [transRes, budgetRes, savingsRes, duesRes, remindersRes, salaryRes] = await Promise.allSettled([
        getTransactions(),
        getBudgets(),
        getSavingsGoals(),
        getDues(),
        getReminders(),
        isEmployee ? getSalaries() : Promise.resolve({ data: [] }),
      ]);

      if (transRes.status === "fulfilled" && transRes.value?.data) {
        const transList = Array.isArray(transRes.value.data) ? transRes.value.data : [];
        setTransactions(
          transList.sort((a: any, b: any) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime())
        );
      }
      if (budgetRes.status === "fulfilled" && budgetRes.value?.data) {
        setBudgets(Array.isArray(budgetRes.value.data) ? budgetRes.value.data : []);
      }
      if (savingsRes.status === "fulfilled" && savingsRes.value?.data) {
        setSavingsGoals(Array.isArray(savingsRes.value.data) ? savingsRes.value.data : []);
      }
      if (duesRes.status === "fulfilled" && duesRes.value?.data) {
        setDues(Array.isArray(duesRes.value.data) ? duesRes.value.data : []);
      }
      if (remindersRes.status === "fulfilled" && remindersRes.value?.data) {
        setReminders(Array.isArray(remindersRes.value.data) ? remindersRes.value.data : []);
      }
      if (salaryRes.status === "fulfilled" && (salaryRes.value as any)?.data) {
        setSalaries(Array.isArray((salaryRes.value as any).data) ? (salaryRes.value as any).data : []);
      }
    } catch (err) {
      console.error("AppDataContext: refreshAllData error:", err);
    }
  }, []);

  // --------------------------------------------------------------------------
  // Instant / Optimistic Transaction Mutations
  // --------------------------------------------------------------------------
  const addTransaction = useCallback(async (txData: any) => {
    const tempId = "temp-" + Date.now();
    const optimisticTx = {
      ...txData,
      _id: tempId,
      id: tempId,
      amount: Number(txData.amount) || 0,
      date: txData.date || new Date().toISOString(),
    };

    // 1. Instant local state update
    setTransactions((prev) => [optimisticTx, ...prev]);

    // Update corresponding budget spent amount optimistically
    if (txData.type === "expense") {
      setBudgets((prevBudgets) =>
        prevBudgets.map((b) => {
          const cat = b.category?.toLowerCase();
          const txCat = (txData.category || "General").toLowerCase();
          if (cat === txCat || cat === "general") {
            return { ...b, spent: (Number(b.spent) || 0) + (Number(txData.amount) || 0) };
          }
          return b;
        })
      );
    }

    try {
      // 2. Perform API call
      const res = await apiAddTransaction(txData);
      const serverTx = res?.data || optimisticTx;

      // Replace optimistic item with server result
      setTransactions((prev) =>
        prev.map((item) => ((item._id === tempId || item.id === tempId) ? serverTx : item))
      );
      return res;
    } catch (err) {
      // Rollback on failure
      setTransactions((prev) => prev.filter((item) => item._id !== tempId && item.id !== tempId));
      throw err;
    }
  }, []);

  const updateTransaction = useCallback(async (id: string, txData: any) => {
    let originalTx: Transaction | undefined;
    setTransactions((prev) => {
      originalTx = prev.find((t) => (t._id || t.id) === id);
      return prev.map((item) => ((item._id || item.id) === id ? { ...item, ...txData } : item));
    });

    try {
      const res = await apiUpdateTransaction(id, txData);
      return res;
    } catch (err) {
      // Rollback
      if (originalTx) {
        setTransactions((prev) =>
          prev.map((item) => ((item._id || item.id) === id ? originalTx! : item))
        );
      }
      throw err;
    }
  }, []);

  const deleteTransaction = useCallback(async (id: string) => {
    let removedTx: Transaction | undefined;
    setTransactions((prev) => {
      removedTx = prev.find((t) => (t._id || t.id) === id);
      return prev.filter((item) => (item._id || item.id) !== id);
    });

    // Revert budget spent amount if expense was removed
    if (removedTx && removedTx.type === "expense") {
      const amt = Number(removedTx.amount) || 0;
      setBudgets((prevBudgets) =>
        prevBudgets.map((b) => {
          const cat = b.category?.toLowerCase();
          const txCat = (removedTx?.category || "General").toLowerCase();
          if (cat === txCat || cat === "general") {
            return { ...b, spent: Math.max(0, (Number(b.spent) || 0) - amt) };
          }
          return b;
        })
      );
    }

    try {
      const res = await apiDeleteTransaction(id);
      return res;
    } catch (err) {
      // Rollback
      if (removedTx) {
        setTransactions((prev) => [removedTx!, ...prev]);
      }
      throw err;
    }
  }, []);

  // --------------------------------------------------------------------------
  // Instant / Optimistic Budget Mutations
  // --------------------------------------------------------------------------
  const addBudget = useCallback(async (bData: any) => {
    const tempId = "temp-b-" + Date.now();
    const optimisticB = { ...bData, _id: tempId, id: tempId };
    setBudgets((prev) => [...prev, optimisticB]);

    try {
      const res = await apiAddBudget(bData);
      const serverB = res?.data || optimisticB;
      setBudgets((prev) =>
        prev.map((item) => ((item._id === tempId || item.id === tempId) ? serverB : item))
      );
      return res;
    } catch (err) {
      setBudgets((prev) => prev.filter((item) => item._id !== tempId && item.id !== tempId));
      throw err;
    }
  }, []);

  const updateBudget = useCallback(async (id: string, bData: any) => {
    let originalB: Budget | undefined;
    setBudgets((prev) => {
      originalB = prev.find((b) => (b._id || b.id) === id);
      return prev.map((item) => ((item._id || item.id) === id ? { ...item, ...bData } : item));
    });

    try {
      const res = await apiUpdateBudget(id, bData);
      return res;
    } catch (err) {
      if (originalB) {
        setBudgets((prev) =>
          prev.map((item) => ((item._id || item.id) === id ? originalB! : item))
        );
      }
      throw err;
    }
  }, []);

  const deleteBudget = useCallback(async (id: string) => {
    let removedB: Budget | undefined;
    setBudgets((prev) => {
      removedB = prev.find((b) => (b._id || b.id) === id);
      return prev.filter((item) => (item._id || item.id) !== id);
    });

    try {
      const res = await apiDeleteBudget(id);
      return res;
    } catch (err) {
      if (removedB) {
        setBudgets((prev) => [...prev, removedB!]);
      }
      throw err;
    }
  }, []);

  // --------------------------------------------------------------------------
  // Instant / Optimistic Savings Goal Mutations
  // --------------------------------------------------------------------------
  const addGoal = useCallback(async (gData: any) => {
    const tempId = "temp-g-" + Date.now();
    const optimisticG = {
      ...gData,
      _id: tempId,
      id: tempId,
      currentAmount: Number(gData.currentAmount || gData.savedAmount) || 0,
      savedAmount: Number(gData.currentAmount || gData.savedAmount) || 0,
      targetAmount: Number(gData.targetAmount) || 0,
    };
    setSavingsGoals((prev) => [...prev, optimisticG]);

    try {
      const res = await apiAddSavingsGoal(gData);
      const serverG = res?.data || optimisticG;
      setSavingsGoals((prev) =>
        prev.map((item) => ((item._id === tempId || item.id === tempId) ? serverG : item))
      );
      return res;
    } catch (err) {
      setSavingsGoals((prev) => prev.filter((item) => item._id !== tempId && item.id !== tempId));
      throw err;
    }
  }, []);

  const updateGoal = useCallback(async (id: string, gData: any) => {
    let originalG: SavingsGoal | undefined;
    setSavingsGoals((prev) => {
      originalG = prev.find((g) => (g._id || g.id) === id);
      return prev.map((item) => ((item._id || item.id) === id ? { ...item, ...gData } : item));
    });

    try {
      const res = await apiUpdateSavingsGoal(id, gData);
      return res;
    } catch (err) {
      if (originalG) {
        setSavingsGoals((prev) =>
          prev.map((item) => ((item._id || item.id) === id ? originalG! : item))
        );
      }
      throw err;
    }
  }, []);

  const deleteGoal = useCallback(async (id: string) => {
    let removedG: SavingsGoal | undefined;
    setSavingsGoals((prev) => {
      removedG = prev.find((g) => (g._id || g.id) === id);
      return prev.filter((item) => (item._id || item.id) !== id);
    });

    try {
      const res = await apiDeleteSavingsGoal(id);
      return res;
    } catch (err) {
      if (removedG) {
        setSavingsGoals((prev) => [...prev, removedG!]);
      }
      throw err;
    }
  }, []);

  const contributeToGoal = useCallback(async (id: string, amount: number) => {
    const numAmt = Number(amount) || 0;
    setSavingsGoals((prev) =>
      prev.map((g) => {
        if ((g._id || g.id) === id) {
          const cur = Number(g.currentAmount || g.savedAmount) || 0;
          const next = cur + numAmt;
          return { ...g, currentAmount: next, savedAmount: next };
        }
        return g;
      })
    );

    try {
      const res = await apiUpdateSavingsGoal(id, { contribution: numAmt });
      return res;
    } catch (err) {
      // Revert on failure
      setSavingsGoals((prev) =>
        prev.map((g) => {
          if ((g._id || g.id) === id) {
            const cur = Number(g.currentAmount || g.savedAmount) || 0;
            const prevAmt = Math.max(0, cur - numAmt);
            return { ...g, currentAmount: prevAmt, savedAmount: prevAmt };
          }
          return g;
        })
      );
      throw err;
    }
  }, []);

  return (
    <AppDataContext.Provider
      value={{
        transactions,
        budgets,
        savingsGoals,
        dues,
        salaries,
        reminders,
        userProfile,
        totalBudget,
        isHydrated,
        isLoading,
        loadingProgress,
        loadingStatus,
        isPreloading,
        preloadAllData,
        refreshAllData,
        resetAppData,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        addBudget,
        updateBudget,
        deleteBudget,
        addGoal,
        updateGoal,
        deleteGoal,
        contributeToGoal,
        setDues,
        setUserProfile,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const context = useContext(AppDataContext);
  if (!context) {
    throw new Error("useAppData must be used within an AppDataProvider");
  }
  return context;
}
