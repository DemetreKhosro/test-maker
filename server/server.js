import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import rateLimit from "express-rate-limit";
import Anthropic from "@anthropic-ai/sdk";

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;
const anthropic = new Anthropic();

app.set("trust proxy", 1);
app.use(
  cors({
    origin: process.env.ALLOWED_ORIGIN || "*",
  })
);
app.use(express.json({ limit: "50kb" }));

app.use(
  "/api/",
  rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.post("/api/generate", async (req, res) => {
  try {
    const { prompt } = req.body;

    if (typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    if (prompt.length > 6000) {
      return res.status(400).json({ error: "Prompt exceeds maximum length" });
    }

    const message = await anthropic.messages.create({
      model: process.env.CLAUDE_MODEL || "claude-sonnet-5-5",
      max_tokens: 8000,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const text = message.content
      .filter((block) => block.type === "text")
      .map((block) => block.text)
      .join("\n");

    return res.json({ text });
  } catch (error) {
    console.error("Claude API error:", error);
    return res.status(500).json({ error: "Failed to generate test" });
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});