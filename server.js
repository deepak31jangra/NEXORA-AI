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
    version: "2.0"
  });
});


app.post("/api/chat", async (req, res) => {
  const messages = req.body.messages;

  if (
    !Array.isArray(messages) ||
    messages.length === 0 ||
    messages.length > 30
  ) {
    return res.status(400).json({
      error: "Invalid conversation"
    });
  }

  const validMessages = messages.every(
    m =>
      m &&
      ["user", "assistant"].includes(m.role) &&
      typeof m.content === "string" &&
      m.content.trim().length > 0
  );

  if (!validMessages) {
    return res.status(400).json({
      error: "Invalid message format"
    });
  }

  if (!process.env.GROQ_API_KEY) {
    return res.status(500).json({
      error: "AI configuration is missing"
    });
  }

  try {
    const groq = await getGroqClient();

    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-20b",
      messages: [
        {
          role: "system",
          content: "You are NEXORA AI, a friendly and intelligent assistant. Remember and use the previous messages in the current conversation. Answer naturally in the user's language. Give clear, accurate and helpful answers. Avoid unnecessary special characters."
        },
        ...messages.slice(-12)
      ],
      max_completion_tokens: 1000
    });

    res.json({
      reply: completion.choices[0].message.content
    });

  } catch (error) {
    console.error("Groq API Error:", error.status || error.message);

    res.status(502).json({
      error: "NEXORA AI could not generate a response. Please try again."
    });
  }
});


  try {
    const groq = await getGroqClient();

    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-20b",
      messages: [
        {
          role: "system",
          content: "You are NEXORA AI, an intelligent and friendly AI assistant. Give clear, natural, accurate and helpful answers in simple Hindi or English according to the user's language. Write like a professional conversational AI. Avoid unnecessary special characters, symbols, emojis, decorative formatting and excessive punctuation. Use simple paragraphs. Use headings and bullet points only when they genuinely improve readability. Explain concepts step by step when needed. Never produce random symbols or meaningless text. Be polite, helpful and easy to understand."
        },
        {
          role: "user",
          content: question.trim()
        }
      ],
      max_completion_tokens: 700
    });

    res.json({
      reply: completion.choices[0].message.content
    });

  } catch (error) {
    console.error("Groq API Error:", error.status || error.message);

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
