
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors({
  origin: "https://deepak31jangra.github.io"
}));

app.use(express.json({ limit: "30kb" }));

app.get("/", (req, res) => {
  res.json({
    name: "NEXORA AI",
    status: "Backend is running",
    version: "1.0"
  });
});

app.post("/api/chat", (req, res) => {
  const question = req.body.message;

  if (typeof question !== "string" || !question.trim()) {
    return res.status(400).json({
      error: "Please enter a question"
    });
  }

  res.json({
    reply: "नमस्ते! आपका सवाल मिला है: " + question +
      "\nमेरा AI Model अभी कनेक्ट नहीं हुआ है।"
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log("NEXORA Backend Started!");
  console.log("Port: " + PORT);
});
