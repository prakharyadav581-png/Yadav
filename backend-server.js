import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use((req,res,next)=>{
  const origin=req.headers.origin;
  if(origin==="https://appassets.androidplatform.net" || origin==="http://localhost:3000"){
    res.setHeader("Access-Control-Allow-Origin",origin);
    res.setHeader("Vary","Origin");
    res.setHeader("Access-Control-Allow-Headers","Content-Type, Authorization");
    res.setHeader("Access-Control-Allow-Methods","GET, POST, OPTIONS");
  }
  if(req.method==="OPTIONS") return res.sendStatus(204);
  next();
});
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/generate", async (req, res) => {
  const { task, prompt, context = {} } = req.body || {};
  if (!task || !prompt) return res.status(400).json({ error: "Task and prompt are required." });
  const key = process.env.OPENAI_API_KEY;
  if (!key) return res.status(503).json({ error: "Online AI is not configured. Add OPENAI_API_KEY to the server environment. Offline tools still work." });

  const instructions = {
    ideas: "Generate 10 distinctive YouTube video ideas. Include a short hook and why each could interest viewers.",
    script: "Write a compelling YouTube video script with a strong opening hook, clear sections, natural spoken language, and a concise CTA.",
    titles: "Generate 15 clickable but honest YouTube titles. Avoid misleading clickbait.",
    description: "Write an SEO-aware YouTube description with a compelling first two lines, useful summary, chapters placeholder, and relevant hashtags.",
    tags: "Suggest relevant YouTube tags as a comma-separated list. Avoid unrelated trending tags.",
    shorts: "Turn the input into a 30-60 second YouTube Shorts script with a fast hook, concise beats, and CTA.",
    thumbnail: "Create 5 thumbnail concepts. For each, provide visual composition, facial/emotional direction if relevant, and 2-5 words of thumbnail text.",
    seo: "Review the topic for YouTube discoverability. Suggest a primary keyword, supporting keywords, title, first two description lines, and tags."
  };
  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${key}` },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        instructions: `You are YouTube AI Studio, a practical creator assistant. ${instructions[task] || "Help with YouTube content creation."}`,
        input: `Creator context: ${JSON.stringify(context)}\n\nRequest: ${prompt}`
      })
    });
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: data.error?.message || "AI request failed." });
    const output = (data.output || []).flatMap(x => x.content || []).filter(x => x.type === "output_text").map(x => x.text).join("\n");
    res.json({ output: output || "No text returned." });
  } catch (e) {
    res.status(500).json({ error: "Could not reach the AI service. Check your connection and server logs." });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`YouTube AI Studio running on http://localhost:${port}`));