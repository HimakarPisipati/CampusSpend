import { getCurrencySymbol } from "../../utils/currency";
import { useState, useEffect, useMemo } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import {
  TrendingUp, TrendingDown, Calendar, Award, AlertCircle, Sparkles, Loader2
} from "lucide-react";
import {
  BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { categories } from "../data/mockData";
import { getTransactions, getBudgets } from "../../api/services";
import { useAccent } from "../../context/AccentContext";
import { useAppData } from "../../context/AppDataContext";

interface AnalyticsPageProps {
  userMode?: string;
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function AnalyticsPage({ userMode = 'student' }: AnalyticsPageProps) {
  const isEmployee = userMode === 'employee';
  const { currentTheme } = useAccent();
  const { transactions: cachedTransactions, totalBudget: cachedTotalBudget, isHydrated } = useAppData();

  const headerGradient = isEmployee ? 'from-blue-500 to-cyan-500' : 'from-[var(--accent-from)] to-[var(--accent-to)]';
  const headerLight = isEmployee ? 'text-blue-100' : 'text-white/80';
  const spinnerColor = isEmployee ? 'text-blue-600' : 'text-[var(--accent-primary)]';
  const barColor = isEmployee ? '#3b82f6' : currentTheme.primary;
  const barLightColor = isEmployee ? '#bfdbfe' : 'rgba(var(--accent-rgb), 0.25)';

  const [transactions, setTransactions] = useState<any[]>(() => (isHydrated ? cachedTransactions : []));
  const [totalBudget, setTotalBudget] = useState<number>(() => (isHydrated ? cachedTotalBudget : 0));
  const [loading, setLoading] = useState(!isHydrated);

  // Default to current calendar month & year (0 = All Time if manually selected)
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());

  useEffect(() => {
    if (isHydrated) {
      setTransactions(cachedTransactions);
      setTotalBudget(cachedTotalBudget);
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        const [transRes, budgetRes] = await Promise.all([
          getTransactions(),
          getBudgets()
        ]);

        setTransactions(Array.isArray(transRes.data) ? transRes.data : []);
        const budgetsList = Array.isArray(budgetRes.data) ? budgetRes.data : [];
        const globalBudgetEntry = budgetsList.find((b: any) => b.category?.toLowerCase() === "general");
        if (globalBudgetEntry) {
          setTotalBudget(Number(globalBudgetEntry.amount) || 0);
        } else {
          const total = budgetsList.reduce((sum: number, b: any) => sum + (Number(b.amount) || 0), 0);
          setTotalBudget(total);
        }
      } catch (err) {
        console.error("Failed to fetch analytics data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [isHydrated, cachedTransactions, cachedTotalBudget]);

  const {
    categoryData, monthlyComparison, topCategories,
    percentageChange, isSpendingLess, avgSpending, bestMonth,
    selectedMonthSpent, prevMonthSpent, activePeriodLabel
  } = useMemo(() => {
    const now = new Date();
    const targetMonth = selectedMonth === 0 ? now.getMonth() + 1 : selectedMonth;
    const targetYear = selectedYear;
    const prevMonth = targetMonth === 1 ? 12 : targetMonth - 1;
    const prevMonthYear = targetMonth === 1 ? targetYear - 1 : targetYear;
    const periodLabel = selectedMonth === 0 ? "All Time" : `${MONTHS[selectedMonth - 1]} ${selectedYear}`;

    if (!transactions || transactions.length === 0) return {
      categoryData: [], monthlyComparison: [], topCategories: [],
      percentageChange: "0.0", isSpendingLess: true, avgSpending: 0, bestMonth: "-",
      selectedMonthSpent: 0, prevMonthSpent: 0, activePeriodLabel: periodLabel
    };

    let currentPeriodSpent = 0;
    let previousPeriodSpent = 0;
    const catMap: { [key: string]: number } = {};
    const monthMap: { [key: string]: { label: string; spent: number } } = {};

    transactions.forEach(t => {
      if (t.type !== 'expense' || !t.date) return;
      const amount = Number(t.amount) || 0;
      const date = new Date(t.date);
      if (isNaN(date.getTime())) return;

      const tMonth = date.getMonth() + 1;
      const tYear = date.getFullYear();
      const ymKey = `${tYear}-${String(tMonth).padStart(2, '0')}`;
      const ymLabel = `${SHORT_MONTHS[tMonth - 1]} '${String(tYear).slice(-2)}`;

      // Group all months chronologically by YYYY-MM for Monthly History & Monthly Avg
      if (!monthMap[ymKey]) {
        monthMap[ymKey] = { label: ymLabel, spent: 0 };
      }
      monthMap[ymKey].spent += amount;

      // Track target month vs previous month for Hero card comparison
      if (tMonth === targetMonth && tYear === targetYear) {
        currentPeriodSpent += amount;
      } else if (tMonth === prevMonth && tYear === prevMonthYear) {
        previousPeriodSpent += amount;
      }

      // Filter Category Breakdown & Top Spending strictly to selected month (unless user explicitly picks All Time)
      const matchesFilter = selectedMonth === 0 || (tMonth === selectedMonth && tYear === selectedYear);
      if (matchesFilter) {
        const catName = t.category || "Other";
        catMap[catName] = (catMap[catName] || 0) + amount;
      }
    });

    const formattedCatData = Object.keys(catMap)
      .map(key => ({ name: key, value: catMap[key] }))
      .sort((a, b) => b.value - a.value);

    const sortedMonthKeys = Object.keys(monthMap).sort((a, b) => a.localeCompare(b));
    const formattedMonthlyData = sortedMonthKeys
      .slice(-6)
      .map(key => ({
        month: monthMap[key].label,
        spent: monthMap[key].spent,
        budget: totalBudget
      }));

    const pChange = previousPeriodSpent > 0
      ? ((currentPeriodSpent - previousPeriodSpent) / previousPeriodSpent) * 100
      : 0;

    const totalSpentAllMonths = sortedMonthKeys.reduce((sum, key) => sum + monthMap[key].spent, 0);
    const numberOfMonths = sortedMonthKeys.length || 1;
    const sortedBySpend = sortedMonthKeys
      .map(key => monthMap[key])
      .sort((a, b) => a.spent - b.spent);

    return {
      categoryData: formattedCatData,
      monthlyComparison: formattedMonthlyData,
      topCategories: formattedCatData.slice(0, 3),
      percentageChange: Math.abs(pChange).toFixed(1),
      isSpendingLess: pChange <= 0,
      avgSpending: Math.round(totalSpentAllMonths / numberOfMonths),
      bestMonth: sortedBySpend.length > 0 ? sortedBySpend[0].label : "-",
      selectedMonthSpent: currentPeriodSpent,
      prevMonthSpent: previousPeriodSpent,
      activePeriodLabel: periodLabel
    };
  }, [transactions, totalBudget, selectedMonth, selectedYear]);

  const COLORS = isEmployee
    ? ['#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6', '#64748b']
    : [currentTheme.primary, '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6', '#64748b'];

  if (loading) {
    return <div className="flex h-[50vh] items-center justify-center"><Loader2 className={`w-8 h-8 animate-spin ${spinnerColor}`} /></div>;
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header & Month Filter */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Analytics</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Showing insights for <span className="font-semibold text-gray-700 dark:text-gray-200">{activePeriodLabel}</span>
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            aria-label="Select Month"
            className="px-3 py-2 text-sm border rounded-xl bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          >
            {MONTHS.map((m, i) => (
              <option key={m} value={i + 1}>{m}</option>
            ))}
            <option value={0}>All Time</option>
          </select>
          {selectedMonth !== 0 && (
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              aria-label="Select Year"
              className="px-3 py-2 text-sm border rounded-xl bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            >
              {[...Array(5)].map((_, i) => {
                const yr = new Date().getFullYear() - i;
                return <option key={yr} value={yr}>{yr}</option>;
              })}
            </select>
          )}
        </div>
      </div>

      <Card className={`p-6 bg-gradient-to-br ${headerGradient} text-white border-0 shadow-xl`}>
        <div className="flex items-start justify-between mb-2">
          <div>
            <p className={`${headerLight} text-sm mb-2`}>
              {selectedMonth === 0 ? "Current Month vs Last Month" : `${MONTHS[selectedMonth - 1]} vs Previous Month`}
            </p>
            <h2 className="text-4xl font-bold">
              {prevMonthSpent === 0 && selectedMonthSpent === 0
                ? "0%"
                : prevMonthSpent === 0
                  ? `${getCurrencySymbol()}${selectedMonthSpent.toLocaleString()}`
                  : `${isSpendingLess ? "-" : "+"}${percentageChange}%`}
            </h2>
            <p className={`${headerLight} text-sm mt-2`}>
              {selectedMonthSpent === 0 && prevMonthSpent === 0
                ? "No spending recorded for this period."
                : prevMonthSpent === 0
                  ? `Spent ${getCurrencySymbol()}${selectedMonthSpent.toLocaleString()} (no prior month data)`
                  : isSpendingLess
                    ? `You spent less than previous month (${getCurrencySymbol()}${prevMonthSpent.toLocaleString()}) 🎉`
                    : `Spending increased vs previous month (${getCurrencySymbol()}${prevMonthSpent.toLocaleString()}) ⚠️`}
            </p>
          </div>
          <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
            {isSpendingLess ? <TrendingDown className="w-8 h-8" /> : <TrendingUp className="w-8 h-8" />}
          </div>
        </div>
      </Card>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-6 bg-white/80 dark:bg-gray-800 backdrop-blur-sm border-0 shadow-lg dark:border-gray-700">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
            {selectedMonth === 0 ? `${MONTHS[new Date().getMonth()]} Spent` : `${MONTHS[selectedMonth - 1]} Spent`}
          </h3>
          <p className="text-lg font-bold text-gray-900 dark:text-white">
            {getCurrencySymbol()}{selectedMonthSpent.toLocaleString()}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {totalBudget > 0 ? `of ${getCurrencySymbol()}${totalBudget.toLocaleString()} budget` : "Monthly total"}
          </p>
        </Card>
        <Card className="p-6 bg-white/80 dark:bg-gray-800 backdrop-blur-sm border-0 shadow-lg dark:border-gray-700">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Top Spending</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {topCategories[0]?.name || "None"} - {getCurrencySymbol()}{(topCategories[0]?.value || 0).toLocaleString()}
          </p>
        </Card>
        <Card className="p-6 bg-white/80 dark:bg-gray-800 backdrop-blur-sm border-0 shadow-lg dark:border-gray-700">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Monthly Avg</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">{getCurrencySymbol()}{avgSpending.toLocaleString()}</p>
        </Card>
        <Card className="p-6 bg-white/80 dark:bg-gray-800 backdrop-blur-sm border-0 shadow-lg dark:border-gray-700">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Best Month</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">{bestMonth === "-" ? "No Data" : bestMonth}</p>
        </Card>
      </div>

      <div id="tutorial-analytics-charts" className="grid lg:grid-cols-2 gap-6">
        <Card className="p-6 bg-white/80 dark:bg-gray-800 backdrop-blur-sm border-0 shadow-lg transition-colors dark:border-gray-700">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Category Breakdown</h3>
            <Badge variant="outline" className="dark:border-gray-600 dark:text-gray-300 flex items-center gap-1.5 px-3 py-1">
              <Calendar className="w-3.5 h-3.5" />
              {activePeriodLabel}
            </Badge>
          </div>

          <ResponsiveContainer width="100%" height={300}>
            {categoryData.length > 0 ? (
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151', color: '#fff' }}
                />
              </PieChart>
            ) : (
              <div className="flex h-full items-center justify-center text-gray-400">No data available</div>
            )}
          </ResponsiveContainer>
        </Card>

        {/* Monthly Comparison Chart */}
        <Card className="p-6 bg-white/80 dark:bg-gray-800 backdrop-blur-sm border-0 shadow-lg transition-colors dark:border-gray-700">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Monthly History</h3>
          </div>

          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyComparison}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="month" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip
                cursor={{ fill: 'transparent' }}
                contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151', color: '#fff' }}
              />
              <Legend />
              <Bar dataKey="spent" fill={barColor} name="Spent" radius={[8, 8, 0, 0]} />
              <Bar dataKey="budget" fill={barLightColor} name="Budget" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}