import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../dist");
const PORT = process.env.PORT || 3001;

app.disable("x-powered-by");
app.get("/api/health", (_req, res) => res.json({ ok: true, service: "rizqen-planner" }));
app.use(express.static(dist));
app.get("*", (_req, res) => res.sendFile(path.join(dist, "index.html")));
app.listen(PORT, "0.0.0.0", () => console.log("RIZQEN Planner listening on port " + PORT));
