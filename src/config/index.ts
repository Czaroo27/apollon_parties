// Application configuration
export const config = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api",
  env: process.env.NODE_ENV,
} as const;
