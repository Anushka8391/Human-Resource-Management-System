// Only origins listed in the environment may call the API from a browser.
const getAllowedOrigins = (env = process.env) =>
  [
    env.CLIENT_URL,
    env.ALLOWED_ORIGINS,
    env.VERCEL_URL ? `https://${env.VERCEL_URL}` : null,
    env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : null,
    env.NODE_ENV === "development" ? "http://localhost:3000" : null,
  ]
    .filter(Boolean)
    .flatMap((value) => value.split(","))
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean);

module.exports = { getAllowedOrigins };
