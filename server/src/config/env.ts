import dotenv from "dotenv";

dotenv.config();

const DEFAULT_PORT = 4000;

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? DEFAULT_PORT),
  clientOrigin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173",
  mongoUri:
    process.env.MONGO_URI ?? "mongodb://127.0.0.1:27017/resumetrik",
  jwtSecret:
    process.env.JWT_SECRET ??
    "development-only-change-this-resumetrik-secret",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "7d",
  authCookieName: process.env.AUTH_COOKIE_NAME ?? "resumetrik_auth",
  geminiApiKey: process.env.GEMINI_API_KEY ?? "",
  geminiModel: process.env.GEMINI_MODEL ?? "gemini-2.5-flash-lite",
  geminiTimeoutMs: Number(process.env.GEMINI_TIMEOUT_MS ?? 45_000),
  semanticServiceUrl:
    process.env.SEMANTIC_SERVICE_URL ?? "http://127.0.0.1:8000",
} as const;

if (env.nodeEnv === "production" && !process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET must be configured in production.");
}
