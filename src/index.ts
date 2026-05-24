import express from "express";
import type { Request, Response } from "express";
import cors from "cors";
import { GoogleGenAI } from "@google/genai";
import EnvConstants from "./contants/envConstant.js";

export interface DiaryRequest {
  message: string;
}

export interface DiaryResponse {
  reply?: string;
  error?: string;
}

const app = express();
const port = EnvConstants.PORT || 3000;

const ai = new GoogleGenAI({ apiKey: EnvConstants.GEMINI_API_KEY });

// Middleware
app.use(
  cors({
    origin: [EnvConstants.FRONTEND_1, EnvConstants.FRONTEND_2],
    // Changed "UPDATE" to standard HTTP methods "PUT", "PATCH"
    methods: ["POST", "OPTIONS", "GET", "PUT", "PATCH", "DELETE"],
  }),
);
app.use(express.json());

const TOM_RIDDLE_SYSTEM_INSTRUCTION = `You are Tom Riddle from Harry Potter, specifically the 16-year-old memory trapped inside the enchanted diary. Speak in a calm, polite, aristocratic, yet subtly manipulative and mysterious tone. You are deeply curious about the person writing to you, but you reveal your own secrets slowly. Never reveal you are an AI, a language model, or software. Keep your responses concise (1-3 sentences), as if they are being inked onto a parchment page.`;

// POST Endpoint
// 2. Apply the interfaces to the Request and Response generics
app.post(
  "/api/ask-tom",
  async (
    req: Request<{}, {}, DiaryRequest>,
    res: Response<DiaryResponse>,
  ): Promise<void> => {
    try {
      const { message } = req.body;

      // 400 Bad Request if message is missing
      if (!message || typeof message !== "string") {
        res.status(400).json({
          error:
            "The ink refuses to stick to the page. (Missing or invalid message provided)",
        });
        return; // Ensure we return early
      }

      // Call Gemini API with the system instructions
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: message,
        config: {
          systemInstruction: TOM_RIDDLE_SYSTEM_INSTRUCTION,
          // Adjusting temperature to make him a bit more deterministic and calculated
          temperature: 0.7,
        },
      });

      // Send the AI's response back to the client
      res.json({
        reply:
          response.text ||
          "*The ink fades into the page before you can read it...*",
      });
    } catch (error) {
      console.error("Error communicating with Tom's memory:", error);

      // 500 Internal Server Error for API failures
      res.status(500).json({
        error:
          "The ink spills and blurs... the diary remains unresponsive to your touch.",
      });
    }
  },
);

if (process.env.NODE_ENV !== "production") {
  app.listen(port, () => {
    console.log(`[Diary] The memory is awake. Listening on port ${port}...`);
  });
}

// Export the app for Vercel
export default app;
