const { GoogleGenerativeAI } = require("@google/generative-ai");
const db = require("../config/db");
const { decryptFields } = require("../config/encryption");
require("dotenv").config();

// Fields to decrypt in transactions table
const ENCRYPTED_FIELDS = ["category", "note"];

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
 * 📷 1. Scan Receipt (OCR + Extraction)
 */
exports.scanReceipt = async (req, res) => {
  console.log("AI Scan Receipt Requested");
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No image uploaded ❌" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ message: "Gemini API key is missing ❌" });
    }

    // Normalize MIME type for Gemini
    let mimeType = req.file.mimetype;
    if (mimeType === "image/jpg") mimeType = "image/jpeg";
    
    console.log(`Processing image: ${mimeType}, Size: ${req.file.size} bytes`);

    const imageData = {
      inlineData: {
        data: req.file.buffer.toString("base64"),
        mimeType: mimeType,
      },
    };

    const prompt = `
      Analyze this receipt image and extract the following details in JSON format:
      - amount (number, just the total amount)
      - merchant (string, name of the shop/brand)
      - date (string, YYYY-MM-DD format)
      - category (string, pick the best one: Food, Transport, Shopping, Entertainment, Health, Utilities, Education, Others)
      - items (array of objects with 'name' and 'price')
      - paymentMethod (string, one of: cash, upi, card)
      - confidence (number, 0-100 indicating how sure you are)

      Return ONLY the JSON. No markdown formatting, no other text.
    `;

    const result = await generateWithFallback(apiKey, (genAI, model) => {
      return model.generateContent([prompt, imageData]);
    });
    const response = await result.response;
    const text = response.text();

    // Parse JSON from the response
    let jsonStr = text;
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      jsonStr = jsonMatch[0];
    } else {
      jsonStr = text.replace(/```json|```/g, "").trim();
    }
    
    let extractedData;
    try {
      extractedData = JSON.parse(jsonStr);
    } catch (parseError) {
      console.error("JSON Parse Error. Raw text:", text);
      return res.status(500).json({ 
        message: "AI returned invalid format ❌", 
        error: "Failed to parse AI response as JSON" 
      });
    }

    res.status(200).json({
      success: true,
      data: extractedData,
    });
  } catch (error) {
    console.error("Scan Receipt Error:", error);
    res.status(500).json({ message: "AI Scan failed ❌", error: error.message });
  }
};

/**
 * 🏷️ 2. Smart Categorization (NLP)
 */
exports.categorizeExpense = async (req, res) => {
  console.log("AI Categorize Requested:", req.body.description);
  try {
    const { description, userMode } = req.body;
    if (!description) {
      return res.status(400).json({ message: "Description is required ❌" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ message: "Gemini API key is missing ❌" });
    }

    const categories = userMode === 'employee'
      ? "Food, Transport, Shopping, Health, Bills, Travel, Investment, Others"
      : "Food, Transport, Shopping, Entertainment, Education, Health, Others";

    const prompt = `
      Given the expense description: "${description}"
      Categorize it into exactly one of these categories: ${categories}.
      Return ONLY the category name and nothing else.
    `;

    const result = await generateWithFallback(apiKey, (genAI, model) => {
      return model.generateContent(prompt);
    });
    const category = result.response.text().trim();

    res.status(200).json({
      success: true,
      category,
    });
  } catch (error) {
    console.error("Categorize Error:", error);
    res.status(500).json({ message: "Auto-categorization failed ❌" });
  }
};

/**
 * 🎯 2b. Smart Goal Categorization for Icons
 */
exports.categorizeGoalIcon = async (req, res) => {
  console.log("AI Goal Icon Requested:", req.body.goalName);
  try {
    const { goalName } = req.body;
    if (!goalName) {
      return res.status(400).json({ message: "Goal name is required ❌" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ message: "Gemini API key is missing ❌" });
    }

    const professionalIcons = [
      'Landmark', 'Briefcase', 'GraduationCap', 'Home', 'Car', 'Gem',
      'HeartPulse', 'Laptop', 'Building', 'Plane', 'Shield', 'Wallet',
      'Coins', 'BarChart3', 'Rocket', 'ShoppingCart', 'Globe', 'Wrench',
      'Smartphone', 'Camera', 'Palette', 'BookOpen', 'Gamepad2', 'Target'
    ];

    const prompt = `
      Given the savings goal name: "${goalName}"
      Pick the SINGLE best and most conceptually related icon from this exact list:
      ${professionalIcons.join(', ')}.
      
      Rules:
      1. ONLY output the exact icon name from the list, nothing else. No punctuation.
      2. Choose the nearest semantic match. For example, "rent" -> "Home", "pc build" -> "Laptop", "gift" -> "ShoppingCart", "emergency" -> "HeartPulse".
      3. If completely unsure, default to "Target".
    `;

    const result = await generateWithFallback(apiKey, (genAI, model) => {
      return model.generateContent(prompt);
    });
    const icon = result.response.text().trim().replace(/[^a-zA-Z0-9]/g, '');

    // Validate the icon just in case the AI hallucinates
    const finalIcon = professionalIcons.includes(icon) ? icon : "Target";

    res.status(200).json({
      success: true,
      icon: finalIcon,
    });
  } catch (error) {
    console.error("Goal Icon Categorize Error:", error);
    res.status(500).json({ message: "Auto-categorization failed ❌", icon: "Target" });
  }
};

/**
 * 🤖 3. "Ask My Expenses" Conversational Chatbot
 */
exports.chatWithAI = async (req, res) => {
  console.log("AI Chat Requested:", req.body.message);
  try {
    const { message, history } = req.body;
    
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ message: "Gemini API key is missing ❌" });
    }

    // Fetch user's recent transactions for context
    const { rows } = await db.query(
      "SELECT * FROM transactions WHERE user_id = $1 ORDER BY date DESC LIMIT 1000",
      [req.user.id]
    );

    // Decrypt fields
    const decryptedTransactions = rows.map(row => {
      const d = decryptFields(row, ENCRYPTED_FIELDS);
      return {
        amount: Number(d.amount),
        category: d.category,
        note: d.note,
        paymentMethod: d.payment_method,
        date: d.date,
        type: d.type
      };
    });

    // Programmatically calculate highly accurate aggregates to prevent LLM math errors
    let totalIncome = 0;
    let totalExpenses = 0;
    const categorySpending = {};

    decryptedTransactions.forEach(t => {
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

    const systemPrompt = `
      You are CampusSense, an AI financial assistant for an expense tracker app called CampusSpend.
      The user is asking questions about their personal finance.
      
      EXACT PRE-CALCULATED FINANCIAL DATA (100% CORRECT):
      - Total Income: ₹${totalIncome}
      - Total Expenses: ₹${totalExpenses}
      - Net Balance: ₹${currentBalance}
      - Exact Category-wise Spending (Sum of all transactions per category): ${JSON.stringify(categorySpending)}
      
      CONTEXT:
      - Current User ID: ${req.user.id}
      - Recent Transactions: ${JSON.stringify(decryptedTransactions.slice(0, 100))}
      
      RULES:
      1. Use the EXACT PRE-CALCULATED FINANCIAL DATA to answer any numerical/total/category queries. Never perform manual sums or guesses.
      2. If asked about specific totals or how much they spent on a category (like Food), read it directly from 'Exact Category-wise Spending'.
      3. Be encouraging and provide smart financial advice.
      4. Use bold text for numbers and key points.
      5. Keep responses concise but helpful.
    `;

    // Filter and map history to ensure alternating roles (user, model, user, model)
    const formattedHistory = [];
    let lastRole = null;

    for (const h of history) {
      const currentRole = h.role === "assistant" ? "model" : "user";
      if (currentRole !== lastRole) {
        formattedHistory.push({
          role: currentRole,
          parts: [{ text: h.content }]
        });
        lastRole = currentRole;
      }
    }

    // Gemini requirement: First message in history must be 'user'
    while (formattedHistory.length > 0 && formattedHistory[0].role === "model") {
      formattedHistory.shift();
    }

    const result = await generateWithFallback(apiKey, async (genAI, model) => {
      // Re-initialize model with the specific systemInstruction prompt
      const configuredModel = genAI.getGenerativeModel({
        model: model.model,
        systemInstruction: systemPrompt
      });
      const chat = configuredModel.startChat({
        history: formattedHistory,
      });
      return await chat.sendMessage(message);
    });

    const response = await result.response;

    res.status(200).json({
      message: response.text(),
    });
  } catch (error) {
    console.error("Chat AI Error:", error);
    res.status(500).json({ 
      message: "Chat failed ❌", 
      error: error.message,
      suggestion: error.message.includes("quota") ? "API Quota exceeded" : "Check console for details"
    });
  }
};
