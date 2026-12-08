import "dotenv/config";
import express from "express";
import fs from "fs";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";

interface AttendanceAnalysisPayload {
  workingDays: number;
  attendedDays: number;
  leaveDays: number;
  attendancePercentage: number;
  status: "critical" | "danger" | "normal" | "best" | "no worries";
  thresholds: {
    critical: number;
    normal: number;
    best: number;
    noWorries: number;
  };
  safeLeavesForNormal: number;
  recoveryDaysForNormal: number;
  daysToReachBest: number;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("GEMINI_API_KEY is not configured in environment secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.post("/api/analyze-attendance", async (req, res) => {
    try {
      const payload = req.body as AttendanceAnalysisPayload;

      if (
        !payload ||
        typeof payload.workingDays !== "number" ||
        typeof payload.attendedDays !== "number" ||
        typeof payload.leaveDays !== "number" ||
        payload.workingDays <= 0
      ) {
        res.status(400).json({
          error: "Invalid attendance metrics provided. Working days must be greater than zero.",
        });
        return;
      }

      const ai = getGeminiClient();

      const prompt = [
        "Analyze the following student academic attendance profile and produce a precise, practical advisory briefing.",
        "",
        `Total Working Days Conducted: ${payload.workingDays}`,
        `Attended Days: ${payload.attendedDays}`,
        `Leave Days Taken: ${payload.leaveDays}`,
        `Current Attendance Percentage: ${payload.attendancePercentage.toFixed(2)}%`,
        `Classified Status Level: "${payload.status}"`,
        `Custom Threshold Rules: critical (< ${payload.thresholds.critical}%), danger (${payload.thresholds.critical}% to < ${payload.thresholds.normal}%), normal (${payload.thresholds.normal}% to < ${payload.thresholds.best}%), best (${payload.thresholds.best}% to < ${payload.thresholds.noWorries}%), no worries (>= ${payload.thresholds.noWorries}%).`,
        `Additional Leaves Allowed (while staying at or above ${payload.thresholds.normal}% normal threshold): ${payload.safeLeavesForNormal} days`,
        `Consecutive Working Days Required to Recover to Normal (${payload.thresholds.normal}%): ${payload.recoveryDaysForNormal} days`,
        `Consecutive Working Days Required to Reach Best (${payload.thresholds.best}%): ${payload.daysToReachBest} days`,
      ].join("\n");

      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: prompt,
        config: {
          systemInstruction:
            "You are an authoritative, encouraging academic advisor for ACADEMORA. Write concise, structured, data-grounded analysis referencing the exact percentages, status level ('critical', 'danger', 'normal', 'best', or 'no worries'), threshold cutoffs, and leave buffer/recovery days. Keep prose crisp, practical, and free of filler.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: {
                type: Type.STRING,
                description: "A concise 6-10 word summary headline reflecting the user's exact status level.",
              },
              executiveSummary: {
                type: Type.STRING,
                description:
                  "2-3 sentences evaluating current attendance standing against the user's custom thresholds and exact status level.",
              },
              leaveBufferAssessment: {
                type: Type.STRING,
                description:
                  "2-3 sentences explaining the exact safe leave allowance for staying at normal level, or the consecutive recovery days required if below normal.",
              },
              riskFactors: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "2-3 specific numerical risks or margin alerts based on proximity to thresholds.",
              },
              recommendations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "3 concrete, actionable recommendations tailored to the user's attendance trajectory.",
              },
            },
            required: [
              "headline",
              "executiveSummary",
              "leaveBufferAssessment",
              "riskFactors",
              "recommendations",
            ],
          },
        },
      });

      const rawText = (response.text ?? "").trim();
      if (!rawText) {
        res.status(502).json({ error: "Gemini API returned an empty analysis response." });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json({ analysis: parsed });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to generate attendance analysis.";
      const lower = message.toLowerCase();
      if (lower.includes("api_key") || lower.includes("permission_denied") || lower.includes("403")) {
        res.status(403).json({
          error:
            "Gemini API key is missing or unauthorized. Please verify GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }
      if (lower.includes("resource_exhausted") || lower.includes("429")) {
        res.status(429).json({
          error: "Gemini API rate limit reached. Please retry in a moment.",
        });
        return;
      }
      res.status(500).json({ error: message });
    }
  });

  const httpServer = http.createServer(app);

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const disableHmr = process.env.DISABLE_HMR === "true";
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: !disableHmr,
        ws: disableHmr ? false : { server: httpServer },
      },
      appType: "spa",
    });
    // Intercept /@vite/client to gracefully handle cloud sandbox WebSocket disconnects
    app.use((req, res, next) => {
      const url = req.url || "";
      if (url.startsWith("/@vite/client")) {
        const origEnd = res.end;
        const chunks: Buffer[] = [];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (res as any).write = function (chunk: unknown, ...args: unknown[]) {
          if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as string));
          return true;
        };
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (res as any).end = function (chunk: unknown, ...args: unknown[]) {
          if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as string));
          let body = Buffer.concat(chunks).toString("utf8");
          body = body.replace(
            /reject\(\/\* @__PURE__ \*\/ new Error\("WebSocket closed without opened\."\)\);/g,
            "resolve();"
          );
          body = body.replace(
            /reject\(new Error\("WebSocket closed without opened\."\)\);/g,
            "resolve();"
          );
          body = body.replace(
            /transport\.connect\(createHMRHandler\(handleMessage\)\);/g,
            "transport.connect(createHMRHandler(handleMessage)).catch(()=>{});"
          );
          body = body.replace(
            /console\.error\(`\[vite\] failed to connect to websocket/g,
            "console.debug(`[vite] failed to connect to websocket"
          );
          res.setHeader("Content-Length", Buffer.byteLength(body));
          // @ts-expect-error express end signature
          return origEnd.call(this, body, ...args);
        };
      }
      next();
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("/{*splat}", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  httpServer.on("error", (err: NodeJS.ErrnoException) => {
    if (err.code === "EADDRINUSE") {
      console.error(
        `Port ${PORT} is already in use. Stop the other process or run with PORT=3001 npm run dev`
      );
      process.exit(1);
    }
    throw err;
  });

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`LOCKIN server listening on http://localhost:${PORT}`);
  });
}

startServer();
