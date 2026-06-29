const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const budgetRoutes = require("./routes/budgetRoutes");
const savingsRoutes = require("./routes/savingsRoutes");
const duesRoutes = require("./routes/duesRoutes");
const salaryRoutes = require("./routes/salaryRoutes");
const reminderRoutes = require("./routes/reminderRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const aiRoutes = require("./routes/aiRoutes");
const receiptRoutes = require("./routes/receiptRoutes");
const adminRoutes = require("./routes/adminRoutes");
const supportRoutes = require("./routes/supportRoutes");

const app = express();

// ✅ Middlewares
const allowedOrigins = [
  "https://campusspend.vercel.app",
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  "http://localhost:3000",
  "http://localhost:4173",
  "http://localhost",
  "https://localhost",
  "capacitor://localhost",
  "http://localhost:8080",
  "http://localhost:8100",
  ...(process.env.FRONTEND_URL ? [process.env.FRONTEND_URL] : []),
];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, Postman, curl)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) return callback(null, true);
    return callback(new Error(`CORS blocked: ${origin}`));
  },
  credentials: true,
}));

app.use(express.json({ limit: '10mb' }));
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// ✅ Health check route
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Expense Tracker Backend Running ✅",
    status: "OK",
  });
});

// ✅ Routes
app.use("/api/auth", authRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/budgets", budgetRoutes);
app.use("/api/savings", savingsRoutes);
app.use("/api/dues", duesRoutes);
app.use("/api/salary", salaryRoutes);
app.use("/api/reminders", reminderRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/receipts", receiptRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/support", supportRoutes);

// ✅ 404 handler
app.use((req, res) => {
  console.log(`404 Error: ${req.method} ${req.url} - Route not found ❌`);
  res.status(404).json({
    message: "Route not found ❌",
  });
});

// ✅ Error handler middleware
app.use((err, req, res, next) => {
  console.error("Error:", err.message);

  res.status(500).json({
    message: "Internal Server Error ❌",
    error: err.message,
  });
});

module.exports = app;