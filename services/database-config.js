// Resolves MySQL connection settings from either a connection URL
// (DATABASE_URL / MYSQL_URL, auto-injected by hosts such as EthioDeploy,
// Railway or Heroku) or the explicit DB_* variables used locally and on Vercel.
//
// An explicit URL always wins, because that is the value the hosting platform
// manages for its private database network.

function parseMysqlUrl(rawUrl) {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== "mysql:" && parsed.protocol !== "mysql2:") return null;
  const sslParam = String(
    parsed.searchParams.get("ssl") || parsed.searchParams.get("sslmode") || ""
  ).toLowerCase();
  return {
    host: parsed.hostname,
    port: Number(parsed.port || 3306),
    user: decodeURIComponent(parsed.username || "root"),
    password: decodeURIComponent(parsed.password || ""),
    database: decodeURIComponent(parsed.pathname.replace(/^\/+/, "") || "nexora_app"),
    ssl: ["1", "true", "required", "require", "verify-ca", "verify-full"].includes(sslParam)
  };
}

function resolveDatabaseConfig(env = process.env) {
  const rawUrl = String(env.DATABASE_URL || env.MYSQL_URL || "").trim();
  if (rawUrl) {
    try {
      const parsed = parseMysqlUrl(rawUrl);
      if (parsed) return parsed;
    } catch (error) {
      console.warn(`Ignoring invalid DATABASE_URL: ${error.message}`);
    }
  }
  return {
    host: env.DB_HOST || "127.0.0.1",
    port: Number(env.DB_PORT || 3306),
    user: env.DB_USER || "root",
    password: env.DB_PASSWORD || "",
    database: env.DB_NAME || "nexora_app",
    ssl: false
  };
}

module.exports = { resolveDatabaseConfig, parseMysqlUrl };
