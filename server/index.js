import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { rateLimit } from "express-rate-limit";

const app = express();
const PORT = Number(process.env.PORT || 3001);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist");

app.disable("x-powered-by");
app.use(express.json({ limit: "32kb" }));

const generationLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 12,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Generation limit reached. Please try again later." }
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "rizqen-studio", aiConfigured: Boolean(process.env.GROQ_API_KEY) });
});

app.post("/api/generate", generationLimit, async (req, res) => {
  const { prompt, projectType = "Web app" } = req.body ?? {};
  if (typeof prompt !== "string" || prompt.trim().length < 8) {
    return res.status(400).json({ error: "Please describe your project in at least 8 characters." });
  }
  if (prompt.length > 6000) {
    return res.status(400).json({ error: "Your project description is too long (maximum 6,000 characters)." });
  }
  if (typeof projectType !== "string" || projectType.length > 40) {
    return res.status(400).json({ error: "Invalid project type." });
  }
  if (!process.env.GROQ_API_KEY) {
    return res.status(503).json({ error: "The generation service is not configured yet. Add GROQ_API_KEY to the Render environment variables." });
  }

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
        temperature: 0.25,
        max_tokens: 7000,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: [
              "You are the code-generation engine for RIZQEN STUDIO.",
              "Generate a useful first version of the requested project as source files.",
              "Return only a JSON object with keys: projectName (string), summary (string), files (array).",
              "Each files item must have path (relative safe path) and content (string).",
              "Create a polished responsive website or web app using plain HTML, CSS and browser JavaScript.",
              "Include index.html and styles.css, and app.js when interaction is useful.",
              "Do not include package scripts, server code, secrets, external API keys, or executable backend code.",
              "Do not use remote libraries or CDNs. Keep all paths relative. Do not claim that generated forms or payments are connected to real services.",
              "Keep output concise enough to fit the token budget. Maximum 6 files. No markdown fences."
            ].join(" ")
          },
          {
            role: "user",
            content: `Project type: ${projectType}\nProject brief: ${prompt.trim()}\nGenerate the project files now.`
          }
        ]
      })
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = payload?.error?.message || "The AI provider could not complete this request.";
      return res.status(response.status === 429 ? 429 : 502).json({ error: message });
    }

    const raw = payload?.choices?.[0]?.message?.content;
    if (typeof raw !== "string") {
      return res.status(502).json({ error: "The AI provider returned an empty response. Please try again." });
    }

    let generated;
    try {
      generated = JSON.parse(raw);
    } catch {
      return res.status(502).json({ error: "The AI response was not valid project data. Please try again." });
    }

    const files = Array.isArray(generated.files)
      ? generated.files
          .filter((file) => file && typeof file.path === "string" && typeof file.content === "string")
          .filter((file) => !file.path.startsWith("/") && !file.path.split("/").includes(".."))
          .slice(0, 6)
          .map((file) => ({ path: file.path, content: file.content.slice(0, 60000) }))
      : [];

    if (!files.some((file) => file.path === "index.html")) {
      return res.status(502).json({ error: "The generated project did not include an index.html file. Please try again." });
    }

    res.json({
      projectName: typeof generated.projectName === "string" ? generated.projectName.slice(0, 80) : "New project",
      summary: typeof generated.summary === "string" ? generated.summary.slice(0, 500) : "Generated project files are ready.",
      files
    });
  } catch (error) {
    console.error("Generation request failed:", error?.message || error);
    res.status(502).json({ error: "Could not reach the generation service. Please try again shortly." });
  }
});

app.use(express.static(dist));
app.get("*", (_req, res) => {
  res.sendFile(path.join(dist, "index.html"), (error) => {
    if (error) res.status(404).send("RIZQEN STUDIO build not found. Run npm run build first.");
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`RIZQEN STUDIO listening on port ${PORT}`);
});
