import dotenv from "dotenv";
dotenv.config();

interface EnvConfig {
    PORT: number;
    NODE_ENV: string;
    DATABASE_URL: string;
    DB_NAME:string;
    INTERNAL_API_SECRET: string;
    STRIPE_SECRET_KEY: string;
    STRIPE_WEBHOOK_SECRET: string;
    CLIENT_URL: string;
    GEMINI_API_KEY:string;
    GEMINI_AI_MODEL:string;
}

const env: EnvConfig = {
    PORT: Number(process.env.PORT) || 8080,
    NODE_ENV: process.env.NODE_ENV || "development",
    DATABASE_URL: process.env.DATABASE_URL || "",
    DB_NAME:process.env.DB_NAME||"",
    INTERNAL_API_SECRET: process.env.INTERNAL_API_SECRET || "",
    STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || "",
    STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET || "",
    CLIENT_URL: process.env.CLIENT_URL || "http://localhost:3000",
    GEMINI_API_KEY: process.env.GEMINI_API_KEY||"",
    GEMINI_AI_MODEL: process.env.GEMINI_AI_MODEL||""
}
export default env;



