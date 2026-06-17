import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase request size limits for handling image uploads
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ limit: "15mb", extended: true }));

// Helper to initialize GoogleGenAI safely on demand
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not defined.");
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// API Check Endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Server is online" });
});

// Post Generation API
app.post("/api/social-media/generate", async (req, res) => {
  try {
    const { prompt, platforms, tone, image } = req.body;

    if (!prompt || !tone) {
      return res.status(400).json({ error: "Prompt and tone parameters are required." });
    }

    if (!platforms || !Array.isArray(platforms) || platforms.length === 0) {
      return res.status(400).json({ error: "Please select at least one social media platform." });
    }

    const ai = getGeminiClient();

    // Prepare content parts
    const parts: any[] = [];

    // Check for optional uploaded image part
    if (image && image.data && image.mimeType) {
      parts.push({
        inlineData: {
          mimeType: image.mimeType,
          data: image.data, // base64 representation
        },
      });
    }

    // Build core instructions based on input characteristics
    const instructionPrompt = `
You are an expert social media strategist and content copywriter.
Analyze the following parameters to generate high-performing posts:
1. Primary Input/Topic Details: "${prompt}"
2. Desired Brand Tone/Persona: "${tone}"
3. Targeted Platforms: ${platforms.join(", ")}
${image ? "4. Image Context: An image was uploaded with this request. Please review its visual elements, colors, subject matter, and mood to write context-aware captions & platform strategic advice." : "4. Image Context: No image was uploaded. Suggest high-level visual concept assets, graphic directions, or layout options that suit the copy."}

Create optimized captions and suggested hashtags for each specified platform. Provide multiple copywriting options per platform (e.g. short, direct, storytelling, value-first, question-based) that adhere to native character/visual constraints.

Respond with valid JSON aligning with the specified structure. Keep the tone authentic and use custom emoji accents where beneficial.
`;

    parts.push({ text: instructionPrompt });

    // Generate content using Gemini 3.5 Flash
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallTuningIdea: {
              type: Type.STRING,
              description: "High-level visual concept/strategic scheduling tip or tone advice matching these platforms.",
            },
            posts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  platform: {
                    type: Type.STRING,
                    description: "Target platform (e.g., 'instagram', 'linkedin', 'twitter', 'facebook', 'tiktok')",
                  },
                  captions: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        label: {
                          type: Type.STRING,
                          description: "Short label describing this option (e.g., 'Punchy Hook', 'Micro-blog Story', 'Questions/Engagement')",
                        },
                        text: {
                          type: Type.STRING,
                          description: "Fully styled caption with appropriate spacing, structural carriage returns, and emojis.",
                        }
                      },
                      required: ["label", "text"]
                    }
                  },
                  hashtags: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Handpicked relevant hashtags (e.g., ['#SaaS', '#DesignTip'] without duplicative prefixes)."
                  },
                  visualTips: {
                    type: Type.OBJECT,
                    properties: {
                      detectedVibe: {
                        type: Type.STRING,
                        description: "Aesthetic feedback on the uploaded graphic or design concepts for creating a visual."
                      },
                      overlaySuggestion: {
                        type: Type.STRING,
                        description: "Recommended graphic text overlay (e.g. bold hook) or color theme suggestion."
                      }
                    },
                    required: ["detectedVibe", "overlaySuggestion"]
                  }
                },
                required: ["platform", "captions", "hashtags", "visualTips"]
              }
            }
          },
          required: ["overallTuningIdea", "posts"]
        }
      }
    });

    const textOutput = response.text;
    if (!textOutput) {
      throw new Error("No response content generated by the model.");
    }

    try {
      const parsedData = JSON.parse(textOutput);
      return res.json(parsedData);
    } catch (parseError: any) {
      console.error("JSON Parsing Error on output:", textOutput);
      return res.status(500).json({
        error: "Failed to parse model output as JSON.",
        rawOutput: textOutput,
      });
    }
  } catch (error: any) {
    console.error("Post generation failed:", error);
    return res.status(500).json({
      error: error.message || "An unexpected error occurred during generation.",
    });
  }
});

// Configure Vite or Static Asset delivery
async function initializeServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite middleware mounted in development mode.");
  } else {
    // Production mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static production assets from /dist.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server successfully started on http://0.0.0.0:${PORT}`);
  });
}

initializeServer().catch((err) => {
  console.error("Server initialization crashed:", err);
});
