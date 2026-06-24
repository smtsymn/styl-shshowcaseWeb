import express, { type Express, type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";

const app: Express = express();

/* ─── Trust proxy (Replit reverse proxy) ─── */
app.set("trust proxy", 1);

/* ─── Request logging ─── */
app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return { id: req.id, method: req.method, url: req.url?.split("?")[0] };
      },
      res(res) {
        return { statusCode: res.statusCode };
      },
    },
  }),
);

/* ─── Security headers (Helmet) ─── */
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: [
          "'self'",
          "data:",
          "https://images.unsplash.com",
          "https://plus.unsplash.com",
          "https://via.placeholder.com",
        ],
        connectSrc: ["'self'"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        objectSrc: ["'none'"],
        frameSrc: ["'none'"],
        frameAncestors: ["'none'"],
        upgradeInsecureRequests: [],
      },
    },
    crossOriginEmbedderPolicy: false,
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true,
    },
    referrerPolicy: { policy: "strict-origin-when-cross-origin" },
    xContentTypeOptions: true,
    xFrameOptions: { action: "deny" },
  }),
);

/* ─── Remove fingerprinting header ─── */
app.disable("x-powered-by");

/* ─── CORS ─── */
const ALLOWED_ORIGINS = (process.env["ALLOWED_ORIGINS"] ?? "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (
        origin.endsWith(".replit.dev") ||
        origin.endsWith(".repl.co") ||
        origin.endsWith(".replit.app")
      ) {
        return callback(null, true);
      }
      if (ALLOWED_ORIGINS.includes(origin)) return callback(null, true);
      if (process.env["NODE_ENV"] === "development") return callback(null, true);
      callback(new Error("CORS: origin not allowed"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Request-ID"],
    credentials: true,
    maxAge: 86400,
  }),
);

/* ─── Body size limits (prevent large payload attacks) ─── */
app.use(express.json({ limit: "64kb" }));
app.use(express.urlencoded({ extended: true, limit: "64kb" }));

/* ─── Global rate limit: 300 req / 15 min per IP ─── */
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Çok fazla istek gönderildi. Lütfen bekleyin." },
  skip: () => process.env["NODE_ENV"] === "development",
});

app.use("/api", globalLimiter);

/* ─── Routes ─── */
app.use("/api", router);

/* ─── 404 handler ─── */
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: "Kaynak bulunamadı." });
});

/* ─── Global error handler — no stack traces in production ─── */
app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
  const status =
    (err as { status?: number; statusCode?: number })?.status ??
    (err as { status?: number; statusCode?: number })?.statusCode ??
    500;

  const isDev = process.env["NODE_ENV"] === "development";
  req.log.error({ err }, "Unhandled error");

  res.status(status).json({
    error: isDev
      ? String((err as Error)?.message ?? err)
      : "Sunucu hatası. Lütfen tekrar deneyin.",
    ...(isDev && { stack: (err as Error)?.stack }),
  });
});

export default app;
