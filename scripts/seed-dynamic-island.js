const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
const { runDatabaseMigrations } = require("../services/database-migrations");
const { resolveDatabaseConfig } = require("../services/database-config");
const { seedDynamicIsland, readSeedData } = require("../services/dynamic-island-store");

function loadEnvFile(file) {
  if (!fs.existsSync(file)) return;
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line) => {
    const entry = line.trim();
    if (!entry || entry.startsWith("#")) return;
    const match = entry.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!match || Object.prototype.hasOwnProperty.call(process.env, match[1])) return;
    let value = match[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    } else {
      value = value.replace(/\s+#.*$/, "").trim();
    }
    process.env[match[1]] = value;
  });
}

async function main() {
  loadEnvFile(path.join(__dirname, "..", ".env"));
  const dbConfig = resolveDatabaseConfig();
  const dbSslEnabled = dbConfig.ssl || /^(1|true|required|yes)$/i.test(String(process.env.DB_SSL || ""));
  const pool = mysql.createPool({
    host: dbConfig.host,
    port: dbConfig.port,
    user: dbConfig.user,
    password: dbConfig.password,
    database: dbConfig.database,
    waitForConnections: true,
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
    enableKeepAlive: true,
    ...(dbSslEnabled ? { ssl: { rejectUnauthorized: false } } : {})
  });
  try {
    await runDatabaseMigrations(pool, console);
    const result = await seedDynamicIsland(pool, readSeedData(), console);
    console.log(`Dynamic Island database ready (${dbConfig.database}).`);
    return result;
  } finally {
    await pool.end();
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}

module.exports = { main };
