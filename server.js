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
  const question = req.body.message;

  if (typeof question !== "string" || !question.trim()) {
    return res.status(400).json({
      error: "Please enter a question"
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
          content: "You are NEXORA AI, a helpful assistant. Answer clearly in Hindi or English according to the user's language. Help with studies, mathematics, general knowledge and coding."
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
