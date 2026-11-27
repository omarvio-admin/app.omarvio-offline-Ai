import "dotenv/config";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import type { Request, Response } from "express";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

async function startServer(): Promise<void> {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: "25mb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({
      status: "ok",
      app: "OMARVIO Offline Ai",
      runtime: "node-express",
    });
  });

  app.get("/api/models/hub", async (req: Request, res: Response) => {
    const query = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const filter =
      typeof req.query.filter === "string" ? req.query.filter.trim() : "";
    const limitParam = Number(req.query.limit) || 24;
    const limit = Math.min(Math.max(limitParam, 1), 40);

    try {
      const url = new URL("https://huggingface.co/api/models");
      if (query) {
        url.searchParams.set("search", query);
      }
      if (filter) {
        url.searchParams.set("filter", filter);
      } else if (!query) {
        url.searchParams.set("filter", "text-generation");
      }
      url.searchParams.set("sort", "downloads");
      url.searchParams.set("direction", "-1");
      url.searchParams.set("limit", String(limit));

      const hfRes = await fetch(url.toString(), {
        headers: {
          Accept: "application/json",
          "User-Agent": "OMARVIO-Offline-Ai/1.0",
        },
      });

      if (!hfRes.ok) {
        res.status(hfRes.status).json({
          error: `Hugging Face Hub returned status ${hfRes.status}`,
        });
        return;
      }

      const rawModels = (await hfRes.json()) as Array<{
        id: string;
        author?: string;
        downloads?: number;
        likes?: number;
        pipeline_tag?: string;
        tags?: string[];
        lastModified?: string;
        private?: boolean;
      }>;

      const models = rawModels
        .filter((m) => !m.private)
        .map((m) => ({
          id: m.id,
          author: m.author || m.id.split("/")[0] || "open-source",
          downloads: m.downloads ?? 0,
          likes: m.likes ?? 0,
          pipelineTag: m.pipeline_tag || "text-generation",
          tags: Array.isArray(m.tags) ? m.tags.slice(0, 8) : [],
          lastModified: m.lastModified || "",
          hubUrl: `https://huggingface.co/${m.id}`,
        }));

      res.json({ models });
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : "Failed to reach Hugging Face Hub.";
      res.status(502).json({ error: msg });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const hmrEnabled =
      process.env.ENABLE_HMR === "true" && process.env.DISABLE_HMR !== "true";

    if (!hmrEnabled) {
      app.get("/@vite/client", (_req: Request, res: Response) => {
        res.type("application/javascript; charset=utf-8").send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement("style");
    style.setAttribute("type", "text/css");
    style.setAttribute("data-vite-dev-id", id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url) {
  return url;
}
export class ErrorOverlay extends HTMLElement {}
`);
      });
    }

    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: hmrEnabled,
        ws: hmrEnabled ? { server: httpServer } : false,
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, "index.html");
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res
          .status(404)
          .send("Build artifacts not found. Run npm run build first.");
      }
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`OMARVIO Offline Ai server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start OMARVIO Offline Ai server:", err);
  process.exit(1);
});
