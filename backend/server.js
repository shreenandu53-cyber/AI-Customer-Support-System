const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const app = express();

// ========================================
// MIDDLEWARE
// ========================================

app.use(cors());
app.use(express.json());

// ========================================
// ROUTES
// ========================================

const authRoutes = require("./routes/authRoutes");
const ticketRoutes = require("./routes/ticketRoutes");
const agentRoutes = require("./routes/agentRoutes");

// NEW: Message routes
const messageRoutes = require("./routes/messageRoutes");

// ========================================
// API ROUTES
// ========================================

app.use("/api/auth", authRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/agent", agentRoutes);

// NEW: Message API
app.use("/api/messages", messageRoutes);

// ========================================
// HOME / TEST ROUTE
// ========================================

app.get("/", (req, res) => {
  res.json({
    message: "AI Customer Support API is running",
  });
});

// ========================================
// PORT
// ========================================

const PORT = process.env.PORT || 5000;

// ========================================
// MONGODB CONNECTION
// ========================================

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connected successfully");

    app.listen(PORT, () => {
      console.log(
        `🚀 Server running at http://localhost:${PORT}`
      );
    });
  })
  .catch((error) => {
    console.error(
      "❌ MongoDB Connection Failed:",
      error.message
    );
  });