import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Gemini Setup
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY || "",
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // AI Chat Endpoint
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, history } = req.body;
      
      const chat = ai.chats.create({
        model: "gemini-3-flash-preview",
        config: {
          systemInstruction: `You are the AI assistant for "Style Hub", a premium fashion store in Bangladesh. 
          You help customers with product queries, styling advice, and order information.
          Our products include:
          - Oversized Premium T-Shirts (৳890)
          - Luxury Polo Shirts (৳1190)
          - Fashion Denim Shirts (৳1450)
          - Slim Fit Jeans (৳1790)
          - Premium Sunglass (৳990)
          - Luxury Men Watch (৳2390)
          - Street Style Cap (৳590)
          - Casual Hoodie Jacket (৳1890)
          - Premium White Sneakers (৳2890)
          
          Payment methods: bKash, Nagad, Rocket (01709775191) and Cards.
          Delivery: All over Bangladesh.
          Tone: Helpful, polite, and stylish. Use emojis frequently! 👗👞
          Always mention that for fast help, they can contact us on WhatsApp at 01709775191.`,
        },
        // SDK doesn't support passing history directly in create yet in this version or it's different.
        // Actually it does if I use it correctly, but I will just use generating content for simplicity if needed, 
        // but the skill says:
        /*
        const chat = ai.chats.create({
          model: "gemini-3-flash-preview",
          config: {
            systemInstruction: "You are a helpful assistant.",
          },
        });
        */
      });

      // Historically, if we want to pass previous messages:
      // We can use generateContent with a list of contents instead of chat if we want stateless or manage history ourselves.
      // Or we can use the chat object.
      
      const contents = history.map((h: any) => ({
        role: h.role,
        parts: h.parts
      }));

      // Add the current message
      contents.push({
        role: "user",
        parts: [{ text: message }]
      });

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: contents,
        config: {
          systemInstruction: `You are the AI assistant for "Style Hub", a premium fashion store in Bangladesh. 
          You help customers with product queries, styling advice, and order information.
          Our products include:
          - Oversized Premium T-Shirts (৳890)
          - Luxury Polo Shirts (৳1190)
          - Fashion Denim Shirts (৳1450)
          - Slim Fit Jeans (৳1790)
          - Premium Sunglass (৳990)
          - Luxury Men Watch (৳2390)
          - Street Style Cap (৳590)
          - Casual Hoodie Jacket (৳1890)
          - Premium White Sneakers (৳2890)
          
          Payment methods: bKash, Nagad, Rocket (01709775191) and Cards.
          Delivery: All over Bangladesh.
          Tone: Helpful, polite, and stylish. Use emojis frequently! 👗👞
          Always mention that for fast help, they can contact us on WhatsApp at 01709775191.`,
        }
      });

      res.json({ text: response.text });
    } catch (error) {
      console.error("AI Chat Error:", error);
      res.status(500).json({ error: "Failed to get AI response" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
