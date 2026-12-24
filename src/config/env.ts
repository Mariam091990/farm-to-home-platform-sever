import dotenv from "dotenv";
dotenv.config();

interface EnvConfig {
    PORT: number;
    NODE_ENV: string;
    DATABASE_URL: string;
    JWT_SECRET: string;
    JWT_EXPIRES_IN: string;
     INTERNAL_API_SECRET: string;
}

const env: EnvConfig = {
    PORT: Number(process.env.PORT) || 8080,
    NODE_ENV: process.env.NODE_ENV || "development",
    DATABASE_URL: process.env.DATABASE_URL || "",
    JWT_SECRET: process.env.JWT_SECRET || "",
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "1h",
    INTERNAL_API_SECRET: process.env.INTERNAL_API_SECRET || "",
    
};
export default env;

// import dotenv from "dotenv";

// dotenv.config();

// interface EnvConfig {
//     PORT: number;
//     NODE_ENV: string;
//     DATABASE_URL: string;

//     BETTER_AUTH_SECRET: string;
//     BETTER_AUTH_URL: string;

//     CLIENT_URL: string;

//     STRIPE_SECRET_KEY: string;
//     STRIPE_WEBHOOK_SECRET: string;
// }

// const requiredEnv = [
//     "DATABASE_URL",
//     "BETTER_AUTH_SECRET",
// ];

// for (const key of requiredEnv) {
//     if (!process.env[key]) {
//         throw new Error(`Missing required environment variable: ${key}`);
//     }
// }

// const env: EnvConfig = {
//     PORT: Number(process.env.PORT) || 8080,
//     NODE_ENV: process.env.NODE_ENV || "development",
//     DATABASE_URL: process.env.DATABASE_URL!,

//     BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET!,
//     BETTER_AUTH_URL: process.env.BETTER_AUTH_URL || "http://localhost:8080",

//     CLIENT_URL: process.env.CLIENT_URL || "http://localhost:3000",

//     STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || "",
//     STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET || "",
// };

// export default env;