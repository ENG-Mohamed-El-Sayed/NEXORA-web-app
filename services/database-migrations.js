const crypto = require("crypto");

// Tables are created first (idempotent on both MariaDB and MySQL 8).
// Column additions are handled separately below, because `ADD COLUMN IF NOT EXISTS`
// is MariaDB-only syntax and breaks on MySQL 8 / PlanetScale / managed MySQL.
const CREATE_TABLE_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    account_id VARCHAR(48) NOT NULL,
    code_hash CHAR(64) NOT NULL,
    expires_at DATETIME(3) NOT NULL,
    used_at DATETIME(3) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY password_reset_lookup (account_id, expires_at)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS account_sessions (
    session_id CHAR(43) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    account_id VARCHAR(48) NOT NULL,
    expires_at DATETIME(3) NOT NULL,
    revoked_at DATETIME(3) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (session_id),
    KEY account_sessions_account (account_id, expires_at),
    CONSTRAINT fk_account_sessions_account FOREIGN KEY (account_id) REFERENCES accounts (account_id)
      ON DELETE CASCADE ON UPDATE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS webauthn_credentials (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    credential_id VARCHAR(1024) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    account_id VARCHAR(48) NOT NULL,
    user_handle VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    public_key TEXT NOT NULL,
    counter BIGINT UNSIGNED NOT NULL DEFAULT 0,
    transports JSON NULL,
    device_type VARCHAR(24) NULL,
    backed_up TINYINT(1) NOT NULL DEFAULT 0,
    aaguid CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL,
    label VARCHAR(80) NOT NULL DEFAULT 'Passkey',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    last_used_at DATETIME(3) NULL,
    revoked_at DATETIME(3) NULL,
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uniq_webauthn_credential_id (credential_id),
    KEY webauthn_credentials_account (account_id, revoked_at),
    CONSTRAINT fk_webauthn_credentials_account FOREIGN KEY (account_id) REFERENCES accounts (account_id)
      ON DELETE CASCADE ON UPDATE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS webauthn_challenges (
    challenge_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    account_id VARCHAR(48) NULL,
    ceremony ENUM('registration', 'authentication') NOT NULL,
    challenge_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    user_handle VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NULL,
    expires_at DATETIME(3) NOT NULL,
    used_at DATETIME(3) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (challenge_id),
    KEY webauthn_challenges_lookup (ceremony, account_id, expires_at),
    KEY webauthn_challenges_expiry (expires_at),
    CONSTRAINT fk_webauthn_challenges_account FOREIGN KEY (account_id) REFERENCES accounts (account_id)
      ON DELETE CASCADE ON UPDATE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS account_face_profiles (
    account_id VARCHAR(48) NOT NULL,
    template_ciphertext MEDIUMTEXT NOT NULL,
    template_iv VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    template_tag VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    template_version TINYINT UNSIGNED NOT NULL DEFAULT 1,
    enrolled_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    last_verified_at DATETIME(3) NULL,
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (account_id),
    CONSTRAINT fk_account_face_profiles_account FOREIGN KEY (account_id) REFERENCES accounts (account_id)
      ON DELETE CASCADE ON UPDATE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS group_member_reads (
    group_id VARCHAR(100) NOT NULL,
    account_id VARCHAR(48) NOT NULL,
    last_read_message_id VARCHAR(100) NULL,
    read_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (group_id, account_id),
    KEY group_member_reads_account (account_id),
    CONSTRAINT fk_group_member_reads_account FOREIGN KEY (account_id) REFERENCES accounts (account_id)
      ON DELETE CASCADE ON UPDATE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS dynamic_island_reminders (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    seed_key CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    kind ENUM('verse', 'adhkar', 'salawat', 'hadith', 'reminder', 'istighfar') NOT NULL,
    sort_order INT UNSIGNED NOT NULL DEFAULT 0,
    surah SMALLINT UNSIGNED NULL,
    ayah SMALLINT UNSIGNED NULL,
    surah_name_ar VARCHAR(80) NULL,
    surah_name_en VARCHAR(120) NULL,
    text MEDIUMTEXT NOT NULL,
    en_text MEDIUMTEXT NULL,
    reference VARCHAR(160) NULL,
    source VARCHAR(255) NULL,
    active TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uniq_dynamic_island_seed_key (seed_key),
    KEY dynamic_island_order (active, sort_order)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS dynamic_island_meta (
    meta_key VARCHAR(64) NOT NULL,
    meta_value TEXT NOT NULL,
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (meta_key)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS dynamic_island_prayer_times (
    city VARCHAR(80) NOT NULL DEFAULT 'Cairo',
    prayer_date DATE NOT NULL,
    method SMALLINT UNSIGNED NOT NULL DEFAULT 5,
    fajr CHAR(5) NOT NULL,
    sunrise CHAR(5) NOT NULL,
    dhuhr CHAR(5) NOT NULL,
    asr CHAR(5) NOT NULL,
    maghrib CHAR(5) NOT NULL,
    isha CHAR(5) NOT NULL,
    source VARCHAR(255) NULL,
    fetched_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (city, prayer_date)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
];

const ADD_COLUMN_STATEMENTS = [
  { table: "accounts", column: "email", definition: "VARCHAR(254) NULL AFTER `display_name`" },
  {
    table: "accounts",
    column: "public_token_hash",
    definition: "CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NULL AFTER `updated_at`"
  },
  {
    table: "accounts",
    column: "public_token_encrypted",
    definition: "VARCHAR(255) CHARACTER SET ascii COLLATE ascii_bin NULL AFTER `public_token_hash`"
  },
  { table: "accounts", column: "public_token_created_at", definition: "DATETIME(3) NULL AFTER `public_token_encrypted`" },
  { table: "accounts", column: "public_token_revoked_at", definition: "DATETIME(3) NULL AFTER `public_token_created_at`" }
];

async function columnExists(pool, table, column) {
  const [rows] = await pool.query(
    `SELECT 1 FROM information_schema.columns
     WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?
     LIMIT 1`,
    [table, column]
  );
  return rows.length > 0;
}

async function indexExists(pool, table, index) {
  const [rows] = await pool.query(
    `SELECT 1 FROM information_schema.statistics
     WHERE table_schema = DATABASE() AND table_name = ? AND index_name = ?
     LIMIT 1`,
    [table, index]
  );
  return rows.length > 0;
}

async function ensureUniqueEmailIndex(pool, logger = console) {
  if (await indexExists(pool, "accounts", "uniq_accounts_email")) {
    return { added: false, reason: "already-present" };
  }

  const [duplicates] = await pool.query(
    `SELECT email FROM accounts
     WHERE email IS NOT NULL AND email <> ''
     GROUP BY email HAVING COUNT(*) > 1 LIMIT 1`
  );
  if (duplicates.length) {
    logger.warn("Skipped the unique accounts.email index because duplicate email addresses already exist.");
    return { added: false, reason: "duplicates" };
  }

  await pool.query("ALTER TABLE accounts ADD UNIQUE KEY uniq_accounts_email (email)");
  return { added: true, reason: "created" };
}

async function ensurePublicTokenIndex(pool, logger = console) {
  if (await indexExists(pool, "accounts", "uniq_accounts_public_token_hash")) {
    return { added: false, reason: "already-present" };
  }

  // On a fresh or fully migrated database the column always exists, but guard
  // anyway so a partial migration gives a clear warning instead of a hard crash.
  if (!(await columnExists(pool, "accounts", "public_token_hash"))) {
    logger.warn("Skipped the unique accounts.public_token_hash index because the column is missing.");
    return { added: false, reason: "missing-column" };
  }

  const [duplicates] = await pool.query(
    `SELECT public_token_hash FROM accounts
     WHERE public_token_hash IS NOT NULL AND public_token_hash <> ''
     GROUP BY public_token_hash HAVING COUNT(*) > 1 LIMIT 1`
  );
  if (duplicates.length) {
    logger.warn("Skipped the unique accounts.public_token_hash index because duplicate hashes already exist.");
    return { added: false, reason: "duplicates" };
  }

  await pool.query("ALTER TABLE accounts ADD UNIQUE KEY uniq_accounts_public_token_hash (public_token_hash)");
  return { added: true, reason: "created" };
}

async function ensureDynamicIslandKindEnum(pool, logger = console) {
  const [rows] = await pool.query(
    `SELECT COLUMN_TYPE FROM information_schema.columns
     WHERE table_schema = DATABASE() AND table_name = 'dynamic_island_reminders' AND column_name = 'kind'
     LIMIT 1`
  );
  const columnType = String(rows[0]?.COLUMN_TYPE || "");
  if (!columnType || columnType.includes("'istighfar'")) return { updated: false };
  try {
    await pool.query(
      `ALTER TABLE dynamic_island_reminders
       MODIFY COLUMN kind ENUM('verse', 'adhkar', 'salawat', 'hadith', 'reminder', 'istighfar') NOT NULL`
    );
    return { updated: true };
  } catch (error) {
    logger.warn("Skipped widening dynamic_island_reminders.kind:", error.message);
    return { updated: false };
  }
}

async function ensureHubJsonColumns(pool, logger = console) {
  // Group voice messages are stored as base64 data URLs inside shared_hub JSON.
  // TEXT (64 KB) silently rejects them, so widen JSON columns to LONGTEXT.
  const [rows] = await pool.query(
    `SELECT table_name, column_name, data_type, is_nullable FROM information_schema.columns
     WHERE table_schema = DATABASE()
       AND ((table_name = 'app_state' AND column_name = 'state_value')
         OR (table_name = 'accounts' AND column_name = 'account_data'))`
  );
  const updated = [];
  for (const row of rows) {
    if (!["varchar", "text", "mediumtext"].includes(String(row.data_type).toLowerCase())) continue;
    const table = row.table_name === "app_state" ? "app_state" : "accounts";
    const column = row.column_name;
    const nullable = String(row.is_nullable).toUpperCase() === "YES" ? "NULL" : "NOT NULL";
    try {
      await pool.query(`ALTER TABLE \`${table}\` MODIFY COLUMN \`${column}\` LONGTEXT ${nullable}`);
      updated.push(`${table}.${column}`);
    } catch (error) {
      logger.warn(`Skipped widening ${table}.${column}:`, error.message);
    }
  }
  return { updated };
}

async function runDatabaseMigrations(pool, logger = console) {
  const [tables] = await pool.query("SHOW TABLES LIKE 'accounts'");
  if (!tables.length) {
    throw new Error("The accounts table does not exist. Import nexora_app.sql before running NEXORA.");
  }

  for (const statement of CREATE_TABLE_STATEMENTS) {
    await pool.query(statement);
  }

  for (const { table, column, definition } of ADD_COLUMN_STATEMENTS) {
    if (await columnExists(pool, table, column)) continue;
    await pool.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${definition}`);
  }

  const kindEnum = await ensureDynamicIslandKindEnum(pool, logger);
  const hubJsonColumns = await ensureHubJsonColumns(pool, logger);
  const emailIndex = await ensureUniqueEmailIndex(pool, logger);
  const publicTokenIndex = await ensurePublicTokenIndex(pool, logger);
  return { emailIndex, publicTokenIndex, kindEnum, hubJsonColumns };
}

function newChallengeId() {
  return crypto.randomUUID();
}

module.exports = { runDatabaseMigrations, ensureUniqueEmailIndex, ensurePublicTokenIndex, ensureHubJsonColumns, newChallengeId };
