
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors({
  origin: "https://deepak31jangra.github.io"
}));

app.use(express.json({ limit: "30kb" }));

let groqClient;

async function getGroqClient() {
  if (!groqClient) {
    const { default: Groq } = await import("groq-sdk");

    groqClient = new Groq({
      apiKey: process.env.GROQ_API_KEY
    });
  }

  return groqClient;
}

app.get("/", (req, res) => {
  res.json({
    name: "NEXORA AI",
    status: "Backend is running",
    version: "3.0"
  });
});

app.post("/api/chat", async (req, res) => {
  try {
    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({
        error: "AI configuration is missing"
      });
    }

    let messages = req.body.messages;

    // पुराने Frontend के लिए भी सपोर्ट
    if (!messages && typeof req.body.message === "string") {
      messages = [
        {
          role: "user",
          content: req.body.message
        }
      ];
    }

    if (
      !Array.isArray(messages) ||
      messages.length === 0 ||
      messages.length > 30
    ) {
      return res.status(400).json({
        error: "Invalid conversation"
      });
    }

    const validMessages = messages.every(m =>
      m &&
      ["user", "assistant"].includes(m.role) &&
      typeof m.content === "string" &&
      m.content.trim().length > 0 &&
      m.content.length <= 10000
    );

    if (!validMessages) {
      return res.status(400).json({
        error: "Invalid message format"
      });
    }

    const conversation = messages.slice(-12).map(m => ({
      role: m.role,
      content: m.content.trim()
    }));

    const groq = await getGroqClient();

    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-20b",
      messages: [
        {
          role: "system",
          content: "You are NEXORA AI, a friendly and intelligent conversational assistant. Remember and use the previous messages in the current conversation. Understand follow-up questions using the conversation context. Answer naturally in simple Hindi or English according to the user's language. Give accurate, clear and helpful answers. Avoid unnecessary special characters, random symbols and excessive formatting. Explain step by step when useful."
        },
        ...conversation
      ],
      max_completion_tokens: 1000
    });

    res.json({
      reply: completion.choices[0].message.content
    });

  } catch (error) {
    console.error(
      "Groq API Error:",
      error.status || error.message
    );

    res.status(502).json({
      error: "NEXORA AI could not generate a response. Please try again."
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log("NEXORA AI Started!");
  console.log("Port: " + PORT);
});
