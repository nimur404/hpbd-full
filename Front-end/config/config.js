// NEXT_PUBLIC_ vars must be referenced statically so Next.js can inline them
export const env = {
  NODE_ENV: process.env.NODE_ENV ?? "development",
  Backend_URL: process.env.BACKEND_URL ?? "http://localhost:3001",
  isProd: process.env.NODE_ENV === "production",
  isDev: process.env.NODE_ENV === "development",

  // Public (client + server)
  APP_URL: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  API_URL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001",
};
