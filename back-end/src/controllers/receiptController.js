const { GoogleGenerativeAI } = require("@google/generative-ai");

// Valid categories (must match frontend)
const VALID_CATEGORIES = [
  "Food", "Transport", "Shopping", "Rent", "Education",
  "Entertainment", "Health", "Bills", "Groceries", "Travel",
  "Salary", "Freelance", "Investment", "Gifts", "Other"
];

// @desc    Scan a receipt image and extract transaction data
// @route   POST /api/receipts/scan
// @access  Private
exports.scanReceipt = async (req, res) => {
  try {
    // 1. Validate file exists
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No image file provided. Please upload a receipt image.",
      });
    }

    // 2. Validate API key
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === "your-gemini-api-key-here") {
      return res.status(500).json({
        success: false,
        message: "AI service is not configured. Please set a valid GEMINI_API_KEY in the .env file.",
      });
    }

    // 3. Initialize Gemini (Moved inside to ensure it picks up the latest trimmed key)
    const genAI = new GoogleGenerativeAI(apiKey);

    // 4. Convert image buffer to base64
    const imageBuffer = req.file.buffer;
    const base64Image = imageBuffer.toString("base64");
    const mimeType = req.file.mimetype;

    console.log(`[ReceiptScanner] Processing image: ${req.file.originalname} (${(imageBuffer.length / 1024).toFixed(1)} KB, ${mimeType})`);

    // 5. Initialize Gemini model (Using Lite version for higher free quota)
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

    // 6. Craft the extraction prompt
    const prompt = `You are a receipt/bill data extraction AI. Analyze the provided receipt or bill image and extract the following information into a JSON object.

IMPORTANT RULES:
- Return ONLY valid JSON, no markdown, no explanation, no code fences.
- If a field cannot be determined, use null.
- "amount" must be the TOTAL amount as a plain number (no currency symbols). If multiple totals exist, use the largest/final one.
- "merchant" is the store, restaurant, or business name.
- "date" must be in "YYYY-MM-DD" format. If the year is missing, assume the current year.
- "category" must be EXACTLY one of: ${VALID_CATEGORIES.join(", ")}. Choose the most appropriate category based on the merchant type and items purchased.
- "paymentMethod" must be exactly one of: "cash", "upi", "card". Infer from the receipt if possible (e.g., card last 4 digits = "card", UPI ref = "upi"), otherwise default to "cash".
- "items" is an array of individual line items with "name" (string) and "price" (number). If items cannot be read, return an empty array.
- "confidence" is your confidence in the extraction accuracy from 0 to 100.

Return this exact JSON structure:
{
  "amount": <number or null>,
  "merchant": "<string or null>",
  "date": "<YYYY-MM-DD or null>",
  "category": "<one of the valid categories>",
  "paymentMethod": "<cash|upi|card>",
  "items": [{"name": "<string>", "price": <number>}],
  "confidence": <0-100>
}`;

    // 7. Send to Gemini Vision
    console.log("[ReceiptScanner] Sending to gemini-flash-lite-latest...");
    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: base64Image,
          mimeType: mimeType,
        },
      },
    ]);

    const responseText = result.response.text().trim();
    console.log("[ReceiptScanner] Raw Gemini response:", responseText);

    // 8. Parse the JSON response
    let extractedData;
    try {
      // Strip potential markdown code fences if Gemini wraps them
      let cleanJson = responseText;
      if (cleanJson.startsWith("```")) {
        cleanJson = cleanJson.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
      }
      extractedData = JSON.parse(cleanJson);
    } catch (parseErr) {
      console.error("[ReceiptScanner] Failed to parse Gemini response:", parseErr.message);
      return res.status(422).json({
        success: false,
        message: "AI could not extract receipt data. Please try a clearer image.",
        raw: responseText,
      });
    }

    // 9. Validate and sanitize extracted data
    const sanitized = {
      amount: typeof extractedData.amount === "number" ? extractedData.amount : null,
      merchant: typeof extractedData.merchant === "string" ? extractedData.merchant : null,
      date: typeof extractedData.date === "string" ? extractedData.date : null,
      category: VALID_CATEGORIES.includes(extractedData.category) ? extractedData.category : "Other",
      paymentMethod: ["cash", "upi", "card"].includes(extractedData.paymentMethod)
        ? extractedData.paymentMethod
        : "cash",
      items: Array.isArray(extractedData.items) ? extractedData.items : [],
      confidence: typeof extractedData.confidence === "number" ? extractedData.confidence : 50,
    };

    console.log("[ReceiptScanner] Extracted data:", sanitized);

    return res.status(200).json({
      success: true,
      data: sanitized,
    });
  } catch (err) {
    console.error("[ReceiptScanner] Error:", err.message || err);

    // Handle specific Gemini API errors
    if (err.message?.includes("API_KEY") || err.message?.includes("API key")) {
      return res.status(500).json({
        success: false,
        message: "Invalid AI API key. Please check your GEMINI_API_KEY in the .env file.",
      });
    }

    if (err.message?.includes("429") || err.message?.includes("quota") || err.message?.includes("Too Many Requests")) {
      return res.status(429).json({
        success: false,
        message: "AI quota exceeded. Your Gemini API free tier limit has been reached. Please enable billing at console.cloud.google.com or try again later.",
      });
    }

    if (err.message?.includes("SAFETY")) {
      return res.status(422).json({
        success: false,
        message: "The image was blocked by safety filters. Please try a different image.",
      });
    }

    if (err.message?.includes("Could not process") || err.message?.includes("INVALID_ARGUMENT")) {
      return res.status(422).json({
        success: false,
        message: "Could not process this image. Please try a clearer photo of the receipt.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to scan receipt. Please try again.",
    });
  }
};

// @desc    Categorize a transaction based on its description
// @route   POST /api/receipts/categorize
// @access  Private
exports.categorizeExpense = async (req, res) => {
  try {
    const { description, userMode } = req.body;

    if (!description) {
      return res.status(400).json({
        success: false,
        message: "Description is required.",
      });
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === "your-gemini-api-key-here") {
      return res.status(500).json({
        success: false,
        message: "AI service is not configured.",
      });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

    // Use specific categories based on user mode
    const categories = userMode === "employee" 
      ? ["Food", "Commute", "Shopping", "Rent / EMI", "Utilities", "Entertainment", "Healthcare", "Office Supplies", "Investments", "Subscriptions", "Other"]
      : ["Food", "Transport", "Shopping", "Rent", "Education", "Entertainment", "Healthcare", "Other"];

    const prompt = `You are a personal finance expert. Categorize the following expense description into EXACTLY one of these categories: ${categories.join(", ")}.
    
    Description: "${description}"
    
    Rules:
    - Return ONLY the category name.
    - No punctuation, no explanation.
    - If unsure, return "Other".`;

    const result = await model.generateContent(prompt);
    const category = result.response.text().trim();

    // Validate that the returned category is in our list
    const finalCategory = categories.includes(category) ? category : "Other";

    return res.status(200).json({
      success: true,
      category: finalCategory,
    });
  } catch (err) {
    console.error("[Categorizer] Error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Failed to categorize expense.",
    });
  }
};
