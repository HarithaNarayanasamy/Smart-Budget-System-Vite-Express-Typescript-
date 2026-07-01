import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

// Safe resolution for both CommonJS and ESModules
const isCjs = typeof __dirname !== "undefined";
const currentDir = isCjs ? __dirname : path.dirname(fileURLToPath(import.meta.url));

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Local JSON Database
const DB_PATH = path.join(currentDir, "data", "db.json");

// Ensure data directory exists
if (!fs.existsSync(path.join(currentDir, "data"))) {
  fs.mkdirSync(path.join(currentDir, "data"), { recursive: true });
}

// Initial DB Structure
const initialDb = {
  users: [
    { id: "1", email: "lharithan@gmail.com", password: "password123", name: "Haritha Lakshmanan" }
  ],
  budgets: [
    {
      id: "b1",
      userId: "1",
      month: "2026-06",
      salary: 65000,
      totalBudgeted: 52000,
      categories: [
        { id: "c1", name: "House Rent", budgeted: 15000, spent: 15000 },
        { id: "c2", name: "EMI", budgeted: 8000, spent: 8000 },
        { id: "c3", name: "Grocery", budgeted: 10000, spent: 7200 },
        { id: "c4", name: "Vegetables", budgeted: 3000, spent: 2100 },
        { id: "c5", name: "Milk", budgeted: 1500, spent: 1200 },
        { id: "c6", name: "Electricity", budgeted: 3000, spent: 2800 },
        { id: "c7", name: "Water", budgeted: 500, spent: 350 },
        { id: "c8", name: "Internet", budgeted: 1000, spent: 999 },
        { id: "c9", name: "Fuel", budgeted: 3000, spent: 2400 },
        { id: "c10", name: "School Fees", budgeted: 4000, spent: 4000 },
        { id: "c11", name: "Medical", budgeted: 2000, spent: 850 },
        { id: "c12", name: "Shopping", budgeted: 5000, spent: 4300 },
        { id: "c13", name: "Dining Out", budgeted: 3000, spent: 3400 }, // Exceeded!
        { id: "c14", name: "Entertainment", budgeted: 2000, spent: 1200 },
        { id: "c15", name: "Other", budgeted: 1000, spent: 900 }
      ]
    }
  ],
  expenses: [
    { id: "e1", userId: "1", date: "2026-06-01", category: "House Rent", amount: 15000, notes: "Monthly Rent" },
    { id: "e2", userId: "1", date: "2026-06-02", category: "EMI", amount: 8000, notes: "Car Loan EMI" },
    { id: "e3", userId: "1", date: "2026-06-05", category: "Grocery", amount: 4500, notes: "Supermarket Restock" },
    { id: "e4", userId: "1", date: "2026-06-10", category: "School Fees", amount: 4000, notes: "Quarterly School Fees" },
    { id: "e5", userId: "1", date: "2026-06-12", category: "Dining Out", amount: 2100, notes: "Family Weekend Dinner" },
    { id: "e6", userId: "1", date: "2026-06-15", category: "Fuel", amount: 1500, notes: "Petrol tank full" },
    { id: "e7", userId: "1", date: "2026-06-18", category: "Grocery", amount: 2700, notes: "Weekly veggies & snacks" },
    { id: "e8", userId: "1", date: "2026-06-20", category: "Electricity", amount: 2800, notes: "TNEB Power Bill" },
    { id: "e9", userId: "1", date: "2026-06-25", category: "Dining Out", amount: 1300, notes: "Swiggy order" },
    { id: "e10", userId: "1", date: "2026-06-26", category: "Fuel", amount: 900, notes: "Petrol refill" },
    { id: "e11", userId: "1", date: "2026-06-28", category: "Water", amount: 350, notes: "Water tanker" },
    { id: "e12", userId: "1", date: "2026-06-29", category: "Shopping", amount: 4300, notes: "Myntra clothes sale" },
    { id: "e13", userId: "1", date: "2026-06-30", category: "Vegetables", amount: 2100, notes: "Local mandi" },
    { id: "e14", userId: "1", date: "2026-06-30", category: "Milk", amount: 1200, notes: "Aavin milk card" },
    { id: "e15", userId: "1", date: "2026-06-30", category: "Medical", amount: 850, notes: "Pharmeasy medicines" },
    { id: "e16", userId: "1", date: "2026-06-30", category: "Internet", amount: 999, notes: "Jio Fiber broadband" },
    { id: "e17", userId: "1", date: "2026-06-30", category: "Entertainment", amount: 1200, notes: "Movie & Popcorn" },
    { id: "e18", userId: "1", date: "2026-06-30", category: "Other", amount: 900, notes: "Daily maid payment" }
  ],
  savingsHistory: [
    { month: "January", monthCode: "2026-01", salary: 65000, spent: 58000, savings: 7000 },
    { month: "February", monthCode: "2026-02", salary: 65000, spent: 54000, savings: 11000 },
    { month: "March", monthCode: "2026-03", salary: 65000, spent: 61000, savings: 4000 },
    { month: "April", monthCode: "2026-04", salary: 65000, spent: 53000, savings: 12000 },
    { month: "May", monthCode: "2026-05", salary: 65000, spent: 49000, savings: 16000 },
    { month: "June", monthCode: "2026-06", salary: 65000, spent: 58299, savings: 6701 }
  ]
};

if (!fs.existsSync(DB_PATH)) {
  fs.writeFileSync(DB_PATH, JSON.stringify(initialDb, null, 2), "utf8");
}

// Read database helper
function readDb() {
  try {
    const data = fs.readFileSync(DB_PATH, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading JSON database:", error);
    return initialDb;
  }
}

// Write database helper
function writeDb(data: any) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf8");
  } catch (error) {
    console.error("Error writing JSON database:", error);
  }
}

// Initialize Gemini Client
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
} else {
  console.warn("GEMINI_API_KEY is not defined. Falling back to rule-based AI insights.");
}

// ----------------------------------------------------
// Authentication REST API Routes
// ----------------------------------------------------

app.post("/api/auth/register", (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ error: "Please provide all required fields." });
  }

  const db = readDb();
  if (db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(400).json({ error: "User with this email already exists." });
  }

  const newUser = {
    id: String(db.users.length + 1),
    email,
    password, // Stored as plain text for demo/mock simplicity
    name
  };

  db.users.push(newUser);
  writeDb(db);

  // Return user info and mock JWT token
  res.json({
    token: `mock-jwt-token-user-${newUser.id}`,
    user: { id: newUser.id, email: newUser.email, name: newUser.name }
  });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const db = readDb();
  const user = db.users.find(
    (u: any) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );

  if (!user) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  res.json({
    token: `mock-jwt-token-user-${user.id}`,
    user: { id: user.id, email: user.email, name: user.name }
  });
});

// ----------------------------------------------------
// Budget REST API Routes
// ----------------------------------------------------

app.get("/api/budget", (req, res) => {
  const userId = "1"; // Default session user
  const month = req.query.month as string || "2026-06";
  const db = readDb();

  let budget = db.budgets.find((b: any) => b.userId === userId && b.month === month);

  if (!budget) {
    // Return empty configuration with defaults
    budget = {
      id: `b_new_${month}`,
      userId,
      month,
      salary: 0,
      totalBudgeted: 0,
      categories: []
    };
  }

  res.json(budget);
});

app.post("/api/budget", (req, res) => {
  const userId = "1";
  const { month, salary, categories } = req.body;

  if (!month || salary === undefined || !categories) {
    return res.status(400).json({ error: "Month, salary, and categories are required." });
  }

  const db = readDb();
  let budgetIndex = db.budgets.findIndex((b: any) => b.userId === userId && b.month === month);

  const totalBudgeted = categories.reduce((sum: number, cat: any) => sum + (Number(cat.budgeted) || 0), 0);

  const updatedBudget = {
    id: budgetIndex >= 0 ? db.budgets[budgetIndex].id : `b_${Date.now()}`,
    userId,
    month,
    salary: Number(salary),
    totalBudgeted,
    categories: categories.map((cat: any, idx: number) => ({
      id: cat.id || `c_${idx}_${Date.now()}`,
      name: cat.name,
      budgeted: Number(cat.budgeted) || 0,
      spent: cat.spent || 0
    }))
  };

  if (budgetIndex >= 0) {
    db.budgets[budgetIndex] = updatedBudget;
  } else {
    db.budgets.push(updatedBudget);
  }

  // Also update or insert current month into savings history
  const monthName = new Date(month + "-02").toLocaleString("default", { month: "long" });
  let savingsIndex = db.savingsHistory.findIndex((s: any) => s.monthCode === month);
  const totalSpent = updatedBudget.categories.reduce((sum: number, c: any) => sum + (c.spent || 0), 0);

  const savingRecord = {
    month: monthName,
    monthCode: month,
    salary: Number(salary),
    spent: totalSpent,
    savings: Math.max(0, Number(salary) - totalSpent)
  };

  if (savingsIndex >= 0) {
    db.savingsHistory[savingsIndex] = savingRecord;
  } else {
    db.savingsHistory.push(savingRecord);
  }

  writeDb(db);
  res.json(updatedBudget);
});

// ----------------------------------------------------
// Expense REST API Routes
// ----------------------------------------------------

app.get("/api/expenses", (req, res) => {
  const userId = "1";
  const month = req.query.month as string || "2026-06";
  const db = readDb();

  // Filter expenses belonging to the requested month (YYYY-MM-*)
  const expenses = db.expenses.filter(
    (e: any) => e.userId === userId && e.date.startsWith(month)
  );

  res.json(expenses);
});

app.post("/api/expenses", (req, res) => {
  const userId = "1";
  const { date, category, amount, notes } = req.body;

  if (!date || !category || amount === undefined) {
    return res.status(400).json({ error: "Date, category, and amount are required." });
  }

  const db = readDb();
  const monthCode = date.substring(0, 7); // Get "YYYY-MM"

  // 1. Add unique expense
  const newExpense = {
    id: `e_${Date.now()}`,
    userId,
    date,
    category,
    amount: Number(amount),
    notes: notes || ""
  };
  db.expenses.push(newExpense);

  // 2. Re-calculate category spent amounts for the budget
  let budget = db.budgets.find((b: any) => b.userId === userId && b.month === monthCode);
  if (budget) {
    const categoryItem = budget.categories.find((c: any) => c.name.toLowerCase() === category.toLowerCase());
    if (categoryItem) {
      categoryItem.spent = (categoryItem.spent || 0) + Number(amount);
    } else {
      // Create category on the fly if it doesn't exist
      budget.categories.push({
        id: `c_${Date.now()}`,
        name: category,
        budgeted: 0,
        spent: Number(amount)
      });
    }

    // Recalculate saving record for savings history
    const totalSpent = budget.categories.reduce((sum: number, c: any) => sum + (c.spent || 0), 0);
    let savingsIndex = db.savingsHistory.findIndex((s: any) => s.monthCode === monthCode);
    if (savingsIndex >= 0) {
      db.savingsHistory[savingsIndex].spent = totalSpent;
      db.savingsHistory[savingsIndex].savings = Math.max(0, db.savingsHistory[savingsIndex].salary - totalSpent);
    }
  }

  writeDb(db);
  res.json(newExpense);
});

app.delete("/api/expenses/:id", (req, res) => {
  const userId = "1";
  const expenseId = req.params.id;

  const db = readDb();
  const expenseIndex = db.expenses.findIndex((e: any) => e.id === expenseId && e.userId === userId);

  if (expenseIndex === -1) {
    return res.status(404).json({ error: "Expense not found." });
  }

  const expense = db.expenses[expenseIndex];
  const monthCode = expense.date.substring(0, 7);

  // Remove expense
  db.expenses.splice(expenseIndex, 1);

  // Deduct from budget spent category
  let budget = db.budgets.find((b: any) => b.userId === userId && b.month === monthCode);
  if (budget) {
    const categoryItem = budget.categories.find((c: any) => c.name.toLowerCase() === expense.category.toLowerCase());
    if (categoryItem) {
      categoryItem.spent = Math.max(0, (categoryItem.spent || 0) - expense.amount);
    }

    // Recalculate saving record for savings history
    const totalSpent = budget.categories.reduce((sum: number, c: any) => sum + (c.spent || 0), 0);
    let savingsIndex = db.savingsHistory.findIndex((s: any) => s.monthCode === monthCode);
    if (savingsIndex >= 0) {
      db.savingsHistory[savingsIndex].spent = totalSpent;
      db.savingsHistory[savingsIndex].savings = Math.max(0, db.savingsHistory[savingsIndex].salary - totalSpent);
    }
  }

  writeDb(db);
  res.json({ success: true, message: "Expense deleted successfully." });
});

// ----------------------------------------------------
// Savings REST API Routes
// ----------------------------------------------------

app.get("/api/savings", (req, res) => {
  const db = readDb();
  res.json(db.savingsHistory);
});

// ----------------------------------------------------
// AI Motivation / Insights Endpoints using Gemini
// ----------------------------------------------------

app.post("/api/ai/motivation", async (req, res) => {
  const { salary, totalBudgeted, totalSpent, remainingBudget, categories, recentExpenses } = req.body;

  const today = new Date();
  const todayStr = today.toLocaleDateString("en-IN", { day: 'numeric', month: 'long', year: 'numeric' });
  const currentDay = today.getDate();
  const totalDays = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const daysLeft = Math.max(1, totalDays - currentDay + 1);

  // Suggested daily limit calculation
  const dailyLimit = Math.max(0, Math.round(remainingBudget / daysLeft));

  const categoryBreakdown = categories
    ? categories.map((c: any) => `- ${c.name}: Budget ₹${c.budgeted} | Spent ₹${c.spent}`).join("\n")
    : "No categories configured.";

  const recentExpensesText = recentExpenses && recentExpenses.length > 0
    ? recentExpenses.slice(0, 4).map((e: any) => `- ₹${e.amount} on ${e.category} (${e.notes || 'No notes'})`).join("\n")
    : "No recent expenses logged.";

  // Rule-based high-quality fallbacks if Gemini fails or is not configured
  const fallbacks = [
    `👏 Excellent! Your daily budget looks stable. Recommended spending for today is ₹${dailyLimit.toLocaleString('en-IN')}. Keep building healthy financial habits!`,
    `🎉 Great job! You have ₹${remainingBudget.toLocaleString('en-IN')} remaining of your budget. Your household savings are on a healthy path!`,
    `💡 Smart tip: Try to monitor shopping or dining out categories this week to maximize your month-end Fixed Deposit savings.`,
    `🌟 Keep it up! Managing a budget of ₹${totalBudgeted.toLocaleString('en-IN')} with careful planning is a fantastic step to financial independence.`
  ];
  const randomFallback = fallbacks[Math.floor(Math.random() * fallbacks.length)];

  if (!ai) {
    return res.json({ text: randomFallback });
  }

  try {
    const prompt = `You are a warm, supportive, and wise financial mentor for an Indian household.
Analyze the following budget and spending profile for the current month:
Salary: ₹${salary}
Total Budget: ₹${totalBudgeted}
Total Spent: ₹${totalSpent}
Remaining Budget: ₹${remainingBudget}
Today's Date: ${todayStr} (Days remaining: ${daysLeft})
Recommended Spending Limit per day: ₹${dailyLimit}

Category breakdown (Category: Budgeted vs Spent):
${categoryBreakdown}

Recent Expenses:
${recentExpensesText}

Generate a short, highly motivating message in English (1-2 sentences) tailored to their financial status.
If they are doing great (e.g. total spent is low, categories under budget, saved money):
- Congratulate them warmly (use friendly Indian cultural nuances or direct, positive encouragement like "Excellent job on keeping groceries under control!").
If they are over spending or close to exceeding budget in key categories (e.g. Grocery, Dining Out):
- Give constructive, motivating, gentle advice (e.g. "Try bringing home-cooked meals this week to save on dining out!").
Keep it punchy, practical, empathetic, and under 60 words. No Markdown stars or formatting in the response, just plain text.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        temperature: 0.7,
      },
    });

    const aiText = response.text?.trim() || randomFallback;
    res.json({ text: aiText });
  } catch (error: any) {
    const isQuotaError = error?.toString()?.includes("429") || error?.toString()?.includes("quota") || error?.toString()?.includes("limit");
    if (isQuotaError) {
      console.warn("Gemini API rate limit or quota exceeded. Serving highly-personalized local financial fallback advice.");
    } else {
      console.warn("Gemini API request bypassed. Serving local financial advisor advice.", error?.message || error);
    }
    res.json({ text: randomFallback });
  }
});

// ----------------------------------------------------
// UI Serving (Vite Development or Production Dist)
// ----------------------------------------------------

async function startUiServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startUiServer();
