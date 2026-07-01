import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { 
  LayoutDashboard, 
  PlusCircle, 
  FileSpreadsheet, 
  PiggyBank, 
  User, 
  Wallet, 
  Calculator,
  ChevronRight,
  LogOut,
  Code
} from "lucide-react";
import Auth from "./components/Auth";
import Dashboard from "./components/Dashboard";
import BudgetSetup from "./components/BudgetSetup";
import ExpenseEntry from "./components/ExpenseEntry";
import Reports from "./components/Reports";
import SavingsView from "./components/SavingsView";
import Profile from "./components/Profile";
import { MonthlyBudget, Expense, SavingHistory } from "./types";

export default function App() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("token"));
  const [user, setUser] = useState<{ id: string; email: string; name: string } | null>(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });

  const [activeTab, setActiveTab] = useState("dashboard");
  const [budget, setBudget] = useState<MonthlyBudget | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [savingsHistory, setSavingsHistory] = useState<SavingHistory[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // ----------------------------------------------------
  // Load State from Backend Express REST APIs
  // ----------------------------------------------------
  const loadData = async () => {
    if (!token) return;
    setIsLoading(true);

    try {
      // 1. Fetch Budget
      const budgetRes = await fetch("/api/budget?month=2026-06");
      const budgetData = await budgetRes.json();
      setBudget(budgetData);

      // 2. Fetch Expenses
      const expensesRes = await fetch("/api/expenses?month=2026-06");
      const expensesData = await expensesRes.json();
      setExpenses(expensesData);

      // 3. Fetch Savings History
      const savingsRes = await fetch("/api/savings");
      const savingsData = await savingsRes.json();
      setSavingsHistory(savingsData);
    } catch (error) {
      console.error("Error loading budget data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadData();
    }
  }, [token]);

  const handleAuthSuccess = (newToken: string, newUser: { id: string; email: string; name: string }) => {
    setToken(newToken);
    setUser(newUser);
    setActiveTab("dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  };

  const handleResetDatabase = async () => {
    // Refresh state from DB values
    await loadData();
  };

  if (!token || !user) {
    return <Auth onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Premium Swiss-Style Header Navbar */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-50 shadow-sm shadow-slate-100/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            
            {/* Logo and App Title */}
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab("dashboard")}>
              <div className="h-10 w-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-emerald-100">
                <Wallet className="h-5 w-5" />
              </div>
              <div>
                <span className="text-base font-black text-slate-900 tracking-tight block">Smart Budget</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block leading-none">June 2026 Planner</span>
              </div>
            </div>

            {/* Main Navigation Row */}
            <nav className="hidden md:flex space-x-1">
              {[
                { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
                { id: "budget", label: "Budget Setup", icon: Calculator },
                { id: "expenses", label: "Log Expense", icon: PlusCircle },
                { id: "reports", label: "Reports & Export", icon: FileSpreadsheet },
                { id: "savings", label: "Wealth Suggester", icon: PiggyBank },
                { id: "profile", label: "Profile & Codebase", icon: User }
              ].map(item => {
                const Icon = item.icon;
                return (
                  <button
                    id={`nav-link-${item.id}`}
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition duration-150 ${
                      activeTab === item.id
                        ? "bg-emerald-50 text-emerald-700"
                        : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Quick Logout button on Header */}
            <div className="flex items-center space-x-3 border-l border-slate-100 pl-4">
              <span className="text-xs text-slate-500 font-bold hidden sm:inline">{user.name}</span>
              <button
                id="header-logout-btn"
                onClick={handleLogout}
                className="p-2 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-xl border border-slate-100 transition duration-150"
                title="Log out of system"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Sticky Tab Navigation */}
      <div className="md:hidden bg-white border-t border-slate-100 fixed bottom-0 left-0 right-0 z-50 py-2.5 px-3 flex justify-around shadow-lg">
        {[
          { id: "dashboard", icon: LayoutDashboard },
          { id: "budget", icon: Calculator },
          { id: "expenses", icon: PlusCircle },
          { id: "reports", icon: FileSpreadsheet },
          { id: "savings", icon: PiggyBank },
          { id: "profile", icon: User }
        ].map(item => {
          const Icon = item.icon;
          return (
            <button
              id={`nav-mobile-link-${item.id}`}
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`p-2.5 rounded-xl transition ${
                activeTab === item.id
                  ? "bg-emerald-50 text-emerald-600 font-bold"
                  : "text-slate-400 hover:text-slate-600"
              }`}
            >
              <Icon className="h-5 w-5" />
            </button>
          );
        })}
      </div>

      {/* Main Container Stage */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 mb-16 md:mb-0">
        {isLoading && !budget ? (
          <div className="min-h-[400px] flex flex-col items-center justify-center space-y-4">
            <svg className="animate-spin h-8 w-8 text-emerald-600" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <p className="text-sm font-semibold text-slate-500">Loading household financial vault...</p>
          </div>
        ) : (
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === "dashboard" && budget && (
              <Dashboard 
                budget={budget} 
                expenses={expenses} 
                savingsHistory={savingsHistory}
                onNavigateTo={setActiveTab}
                onRefreshData={loadData}
              />
            )}

            {activeTab === "budget" && budget && (
              <BudgetSetup 
                currentBudget={budget} 
                onBudgetSaved={loadData} 
              />
            )}

            {activeTab === "expenses" && budget && (
              <ExpenseEntry 
                currentBudget={budget} 
                expenses={expenses}
                onExpenseAdded={loadData}
                onExpenseDeleted={loadData}
              />
            )}

            {activeTab === "reports" && budget && (
              <Reports 
                budget={budget} 
                expenses={expenses} 
                savingsHistory={savingsHistory} 
              />
            )}

            {activeTab === "savings" && (
              <SavingsView 
                savingsHistory={savingsHistory} 
              />
            )}

            {activeTab === "profile" && (
              <Profile 
                currentUser={user} 
                onResetDatabase={handleResetDatabase}
                onLogout={handleLogout}
              />
            )}
          </motion.div>
        )}
      </main>
    </div>
  );
}
