const crypto = require("crypto");
const {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse
} = require("@simplewebauthn/server");

const DEFAULT_CHALLENGE_TTL_MS = 5 * 60 * 1000;
const MIN_CHALLENGE_TTL_MS = 30 * 1000;
const MAX_CHALLENGE_TTL_MS = 10 * 60 * 1000;
const DEFAULT_TIMEOUT_MS = 60 * 1000;
// Generated once per process so repeated challenges in this server instance
// always hash with the same secret when no environment secret is configured.
const FALLBACK_CHALLENGE_SECRET = crypto.randomBytes(32).toString("hex");

// Production defaults used when the hosting platform does not inject explicit
// WebAuthn settings. Environment variables still override these values.
const DEFAULT_WEBAUTHN_RP_ID = "nexora-web-app.ethiodeploy.app";
const DEFAULT_WEBAUTHN_ORIGIN = "https://nexora-web-app.ethiodeploy.app";

function normalizeOrigin(value) {
  try {
    const url = new URL(String(value || "").trim());
    if (!["http:", "https:"].includes(url.protocol)) return "";
    return url.origin;
  } catch {
    return "";
  }
}

function validRpId(value) {
  const rpId = String(value || "").trim().toLowerCase();
  if (!rpId || rpId.length > 253) return "";
  if (rpId === "localhost") return rpId;
  if (!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(rpId)) return "";
  return rpId;
}

function parseChallengeTtl(value) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return DEFAULT_CHALLENGE_TTL_MS;
  return Math.min(MAX_CHALLENGE_TTL_MS, Math.max(MIN_CHALLENGE_TTL_MS, Math.round(parsed)));
}

function getWebAuthnConfig(overrides = {}) {
  const rpID = validRpId(overrides.rpID ?? process.env.WEBAUTHN_RP_ID ?? DEFAULT_WEBAUTHN_RP_ID);
  const origin = normalizeOrigin(overrides.origin ?? process.env.WEBAUTHN_ORIGIN ?? DEFAULT_WEBAUTHN_ORIGIN);
  const rpName = String(overrides.rpName ?? process.env.WEBAUTHN_RP_NAME ?? "NEXORA").trim().slice(0, 80) || "NEXORA";
  const challengeTTLMs = parseChallengeTtl(overrides.challengeTTLMs ?? process.env.WEBAUTHN_CHALLENGE_TTL_MS);
  const challengeSecret = String(
    overrides.challengeSecret
      ?? process.env.WEBAUTHN_CHALLENGE_SECRET
      ?? process.env.PASSWORD_RESET_SECRET
      ?? process.env.ASSISTANT_SESSION_SECRET
      ?? ""
  ) || FALLBACK_CHALLENGE_SECRET;
  return {
    rpID,
    rpName,
    origin,
    challengeTTLMs,
    challengeSecret,
    configured: Boolean(rpID && origin)
  };
}

function hashChallenge(challenge, config = getWebAuthnConfig()) {
  return crypto.createHmac("sha256", config.challengeSecret).update(String(challenge || "")).digest("hex");
}

function challengeHashMatches(storedHash, config = getWebAuthnConfig()) {
  const expected = Buffer.from(String(storedHash || ""), "hex");
  return (challenge) => {
    const actual = Buffer.from(hashChallenge(challenge, config), "hex");
    return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
  };
}

function createChallengeSecret() {
  return crypto.randomBytes(32).toString("base64url");
}

function deriveUserHandle(accountId, config = getWebAuthnConfig()) {
  return crypto
    .createHmac("sha256", config.challengeSecret)
    .update(`webauthn-user:${String(accountId || "")}`)
    .digest()
    .subarray(0, 32)
    .toString("base64url");
}

function challengeFromClientData(response) {
  const clientDataJSON = response?.response?.clientDataJSON;
  if (typeof clientDataJSON !== "string" || !clientDataJSON) return "";
  try {
    const parsed = JSON.parse(Buffer.from(clientDataJSON, "base64url").toString("utf8"));
    return typeof parsed?.challenge === "string" ? parsed.challenge : "";
  } catch {
    return "";
  }
}

function parseTransports(value) {
  let transports = value;
  if (typeof transports === "string") {
    try {
      transports = JSON.parse(transports);
    } catch {
      transports = transports.split(",");
    }
  }
  if (!Array.isArray(transports)) return [];
  const allowed = new Set(["usb", "nfc", "ble", "internal", "hybrid", "smart-card"]);
  return [...new Set(transports.map((item) => String(item).trim().toLowerCase()).filter((item) => allowed.has(item)))].slice(0, 8);
}

function publicKeyToBase64Url(publicKey) {
  return Buffer.from(publicKey).toString("base64url");
}

function publicKeyFromBase64Url(value) {
  return Buffer.from(String(value || ""), "base64url");
}

function credentialFromRow(row) {
  return {
    id: row.credential_id,
    publicKey: publicKeyFromBase64Url(row.public_key),
    counter: Number(row.counter) || 0,
    transports: parseTransports(row.transports)
  };
}

async function buildRegistrationOptions({ config, userHandle, userName, userDisplayName, excludeCredentials = [] }) {
  return generateRegistrationOptions({
    rpName: config.rpName,
    rpID: config.rpID,
    userID: publicKeyFromBase64Url(userHandle),
    userName: String(userName || "").slice(0, 254) || "NEXORA student",
    userDisplayName: String(userDisplayName || "").slice(0, 80) || "NEXORA student",
    timeout: DEFAULT_TIMEOUT_MS,
    attestationType: "none",
    excludeCredentials: excludeCredentials.map((credential) => ({
      id: credential.credential_id,
      transports: parseTransports(credential.transports)
    })),
    authenticatorSelection: {
      residentKey: "required",
      requireResidentKey: true,
      userVerification: "required"
    }
  });
}

async function buildAuthenticationOptions({ config, allowCredentials = [] }) {
  return generateAuthenticationOptions({
    rpID: config.rpID,
    timeout: DEFAULT_TIMEOUT_MS,
    userVerification: "required",
    allowCredentials: allowCredentials.length
      ? allowCredentials.map((credential) => ({
          id: credential.credential_id,
          transports: parseTransports(credential.transports)
        }))
      : undefined
  });
}

async function verifyRegistration({ response, expectedChallenge, config = getWebAuthnConfig() }) {
  return verifyRegistrationResponse({
    response,
    expectedChallenge,
    expectedOrigin: config.origin,
    expectedRPID: config.rpID,
    requireUserVerification: true
  });
}

async function verifyAuthentication({ response, expectedChallenge, credential, config = getWebAuthnConfig() }) {
  return verifyAuthenticationResponse({
    response,
    expectedChallenge,
    expectedOrigin: config.origin,
    expectedRPID: config.rpID,
    credential,
    requireUserVerification: true
  });
}

function counterLooksReplayed(storedCounter, newCounter) {
  return Number(storedCounter) > 0 && Number(newCounter) <= Number(storedCounter);
}

module.exports = {
  DEFAULT_CHALLENGE_TTL_MS,
  getWebAuthnConfig,
  normalizeOrigin,
  validRpId,
  hashChallenge,
  challengeHashMatches,
  createChallengeSecret,
  deriveUserHandle,
  challengeFromClientData,
  parseTransports,
  publicKeyToBase64Url,
  publicKeyFromBase64Url,
  credentialFromRow,
  buildRegistrationOptions,
  buildAuthenticationOptions,
  verifyRegistration,
  verifyAuthentication,
  counterLooksReplayed
};
