const { GoogleGenerativeAI } = require("@google/generative-ai");
const db = require("../config/db");
const { decryptFields } = require("../config/encryption");

// Fields that are encrypted in our DB
const TRANS_ENCRYPTED = ["category", "note"];
const BUDGET_ENCRYPTED = ["category", "amount", "alert_threshold"];

// List of fallback models to bypass standard free tier quota limits
const MODELS = [
  "gemini-2.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-2.5-flash",
  "gemini-3.1-flash-lite-preview"
];

// Helper to run a Gemini generation with automatic model fallback on 429/quota limits
async function generateWithFallback(apiKey, runAction) {
  const genAI = new GoogleGenerativeAI(apiKey);
  let lastError = null;

  for (const modelName of MODELS) {
    try {
      console.log(`[Gemini] Attempting call with model: ${modelName}`);
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await runAction(genAI, model);
      return result;
    } catch (err) {
      const errMsg = err.message || "";
      console.warn(`[Gemini] Model ${modelName} failed:`, errMsg);
      lastError = err;
      
      // If it's a 429 (quota limit) or 404, try the next model
      if (errMsg.includes("quota") || errMsg.includes("429") || errMsg.includes("limit") || errMsg.includes("404")) {
        continue;
      }
      
      // Fallback for other unexpected connection/API errors as well
      continue;
    }
  }

  throw lastError || new Error("All fallback models failed.");
}

/**
 * @desc    Chat with AI about financial data
 * @route   POST /api/ai/chat
 * @access  Private
 */
exports.chatWithAI = async (req, res) => {
  try {
    const { message, history } = req.body;

    if (!message) {
      return res.status(400).json({ message: "Message is required" });
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return res.status(500).json({ message: "AI service not configured." });
    }

    // 1. Fetch User Data for Context
    const userId = req.user.id;

    // Fetch transactions (higher limit for accurate calculations)
    const { rows: transRows } = await db.query(
      "SELECT * FROM transactions WHERE user_id = $1 ORDER BY date DESC LIMIT 1000",
      [userId]
    );
    const transactions = transRows.map(row => {
      const d = decryptFields(row, TRANS_ENCRYPTED);
      return {
        date: d.date,
        amount: Number(d.amount),
        category: d.category,
        note: d.note,
        type: d.type
      };
    });

    // Fetch budgets
    const { rows: budgetRows } = await db.query(
      "SELECT * FROM budgets WHERE user_id = $1",
      [userId]
    );
    const budgets = budgetRows.map(row => {
      const d = decryptFields(row, BUDGET_ENCRYPTED);
      return {
        category: d.category,
        limit: Number(d.amount)
      };
    });

    // Programmatically calculate sums to prevent LLM math errors
    let totalIncome = 0;
    let totalExpenses = 0;
    const categorySpending = {};

    transactions.forEach(t => {
      const amt = Number(t.amount) || 0;
      if (t.type === 'income') {
        totalIncome += amt;
      } else if (t.type === 'expense') {
        totalExpenses += amt;
        const cat = t.category || 'Others';
        categorySpending[cat] = (categorySpending[cat] || 0) + amt;
      }
    });

    const currentBalance = totalIncome - totalExpenses;

    // 3. Construct System Context
    const systemPrompt = `
You are "CampusSpend AI" (CampusSense), a helpful financial assistant for students and employees.
You have access to the user's financial data below. 
Answer questions accurately based on this data. If you don't know something, say so.
Use a friendly, professional tone. Use emojis sparingly.

EXACT PRE-CALCULATED FINANCIAL DATA (100% CORRECT):
- Total Income: ₹${totalIncome}
- Total Expenses: ₹${totalExpenses}
- Net Balance: ₹${currentBalance}
- Exact Category-wise Spending (Sum of all transactions per category): ${JSON.stringify(categorySpending)}

USER DATA CONTEXT:
- Recent Transactions: ${JSON.stringify(transactions.slice(0, 100))}
- Active Budgets: ${JSON.stringify(budgets)}

TODAY'S DATE: ${new Date().toISOString().split('T')[0]}
CURRENCY: INR (₹)

RULES:
1. Use the EXACT PRE-CALCULATED FINANCIAL DATA to answer any numerical/total/category queries. Never perform manual sums or guesses.
2. If asked about specific totals or how much they spent on a category (like Food), read it directly from 'Exact Category-wise Spending'.
`;

    const result = await generateWithFallback(apiKey, async (genAI, model) => {
      // Re-initialize model with the specific systemInstruction prompt (using history model parameter)
      const configuredModel = genAI.getGenerativeModel({
        model: model.model,
      });
      const chat = configuredModel.startChat({
        history: [
          { role: "user", parts: [{ text: systemPrompt }] },
          { role: "model", parts: [{ text: "Understood. I am CampusSpend AI, your financial assistant. How can I help you today?" }] },
          ...(history || []).map(msg => ({
            role: msg.role === "user" ? "user" : "model",
            parts: [{ text: msg.content }]
          }))
        ],
      });
      return await chat.sendMessage(message);
    });

    const response = await result.response;
    const text = response.text();

    res.status(200).json({
      success: true,
      message: text
    });

  } catch (err) {
    console.error("[ChatController] Error:", err.message);
    res.status(500).json({ 
      message: "I'm having trouble thinking right now. Please try again later.",
      error: err.message 
    });
  }
};
