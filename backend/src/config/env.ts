import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3333),
  // Número de proxies confiáveis entre a internet e o Express. Use 1 se houver um único proxy reverso.
  TRUST_PROXY_HOPS: z.coerce.number().int().nonnegative().default(0),
  DATABASE_URL: z.string().min(1, "DATABASE_URL não foi configurada."),
  JWT_SECRET: z.string().min(32, "JWT_SECRET precisa ter pelo menos 32 caracteres."),
  CORS_ORIGINS: z.string().default("http://localhost:8100,http://localhost:4200"),
  APP_BASE_URL: z.string().url().optional(),
  API_FOOTBALL_KEY: z.string().min(1).optional(),
  NEWSDATA_API_KEY: z.string().min(1).optional(),
  OPENROUTER_API_KEY: z.string().min(1).optional(),
  OPENROUTER_MODEL: z.string().min(1).default("openrouter/free"),
  RESEND_API_KEY: z.string().min(1).optional(),
  RESEND_FROM: z.string().min(1).optional()
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Configuração inválida:", parsed.error.flatten().fieldErrors);
  throw new Error("Verifique as variáveis de ambiente do backend.");
}

export const corsOrigins = parsed.data.CORS_ORIGINS
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// Em produção, nunca gere links de recuperação apontando silenciosamente para
// localhost. Se APP_BASE_URL não estiver definida, usa a primeira origem CORS
// configurada (a origem pública permitida pelo próprio backend).
const productionFallback = corsOrigins.find((origin) => {
  try {
    return new URL(origin).protocol === "https:";
  } catch {
    return false;
  }
});

const appBaseUrl = parsed.data.APP_BASE_URL ??
  (parsed.data.NODE_ENV === "production"
    ? productionFallback ?? corsOrigins[0]
    : "http://localhost:8100");

if (!appBaseUrl) {
  throw new Error("Configure APP_BASE_URL ou ao menos uma origem em CORS_ORIGINS.");
}

if (
  parsed.data.NODE_ENV === "production" &&
  new URL(appBaseUrl).protocol !== "https:"
) {
  console.warn("APP_BASE_URL não usa HTTPS em produção; confira a configuração dos links de recuperação.");
}

export const env = {
  ...parsed.data,
  APP_BASE_URL: appBaseUrl
};
