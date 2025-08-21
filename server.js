import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(bodyParser.json({ limit: "10mb" }));

app.post("/api/analyze", async (req, res) => {
  try {
    const { imageData, mimeType } = req.body;

    const promptText = `Analyze the image and determine if the food shown is fresh or spoiled.
    Provide a simple classification (either "Fresh" or "Spoiled") followed by a short reason.
    Format your response as: "Status: [Fresh/Spoiled]. Reason: [your reason here]"`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                { text: promptText },
                { inlineData: { mimeType, data: imageData } }
              ],
            },
          ],
        }),
      }
    );

    const result = await response.json();

    console.log("Gemini API response:", JSON.stringify(result, null, 2)); // 🔍 log for debugging
    res.json(result);
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "Something went wrong" });
  }
});

app.listen(5000, () => console.log("Server running on http://localhost:5000"));
