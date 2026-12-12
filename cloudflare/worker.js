// Copyright © 2026 AHM
// AHM Browser account, OAuth and sync API.
// Deploy only after reviewing the schema migration and running the staging checks.

const API_ORIGIN = "https://ahm-browser-api.ahmterra.workers.dev";
const SESSION = "ahm_session";
const OAUTH_STATE = "ahm_oauth_state";
const OAUTH_VERIFIER = "ahm_oauth_verifier";
const OAUTH_LINK_ACCOUNT = "ahm_oauth_link_account";
const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60;
const PASSWORD_ITERATIONS = 600000;
const COLLECTIONS = new Set(["bookmarks", "history", "settings", "tabs", "extensions", "vault"]);
const encoder = new TextEncoder();
let schemaPromise;

const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), {
  status,
  headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
    "referrer-policy": "no-referrer",
    ...headers
  }
});

const randomBytes = (size = 32) => crypto.getRandomValues(new Uint8Array(size));
const b64url = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
const fromB64url = value => {
  if (typeof value !== "string" || !/^[A-Za-z0-9_-]+$/.test(value)) throw new Error("invalid_base64url");
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - value.length % 4) % 4);
  return Uint8Array.from(atob(padded), c => c.charCodeAt(0));
};
const token = (size = 32) => b64url(randomBytes(size));
const sha256 = async value => new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
const hash = async value => Array.from(await sha256(value), b => b.toString(16).padStart(2, "0")).join("");
const cookie = (name, value, age) =>
  name + "=" + value + "; Path=/; Max-Age=" + age + "; HttpOnly; Secure; SameSite=Lax";
const clearCookie = name => cookie(name, "", 0);

function getCookie(request, name) {
  for (const part of (request.headers.get("cookie") || "").split(";")) {
    const index = part.indexOf("=");
    if (index > 0 && part.slice(0, index).trim() === name) return part.slice(index + 1).trim();
  }
  return null;
}

function responseHeaders(origin, extra = {}) {
  const headers = new Headers(extra);
  if (origin) {
    headers.set("access-control-allow-origin", origin);
    headers.set("access-control-allow-credentials", "true");
    headers.set("vary", "Origin");
  }
  headers.set("strict-transport-security", "max-age=31536000; includeSubDomains");
  headers.set("x-content-type-options", "nosniff");
  headers.set("referrer-policy", "no-referrer");
  return headers;
}

function allowedOrigins(env) {
  return new Set([API_ORIGIN, ...(env.ALLOWED_ORIGINS || "").split(",").map(x => x.trim()).filter(Boolean)]);
}

function corsHeaders(request, env) {
  const origin = request.headers.get("origin");
  if (!origin) return responseHeaders(null);
  return responseHeaders(allowedOrigins(env).has(origin) ? origin : null);
}

const T = value => ({ type: "text", value: String(value) });
const I = value => ({ type: "integer", value: String(Math.trunc(value)) });
const N = { type: "null" };
const sqlValue = value => !value || value.type === "null"
  ? null
  : value.type === "integer" || value.type === "float"
    ? Number(value.value)
    : value.value ?? null;

function databaseURL(env) {
  if (!env.TURSO_URL || !env.TURSO_AUTH_TOKEN) throw new Error("turso_not_configured");
  return env.TURSO_URL.trim().replace(/^libsql:/, "https:").replace(/\/+$/, "");
}

async function query(env, sql, args = []) {
  const response = await fetch(databaseURL(env) + "/v2/pipeline", {
    method: "POST",
    headers: {
      authorization: "Bearer " + env.TURSO_AUTH_TOKEN,
      "content-type": "application/json"
    },
    body: JSON.stringify({
      baton: null,
      requests: [
        { type: "execute", stmt: { sql, args } },
        { type: "close" }
      ]
    })
  });
  if (!response.ok) throw new Error("turso_http_" + response.status);
  const data = await response.json();
  const result = data.results?.[0];
  if (!result || result.type !== "ok") throw new Error("turso_query_failed");
  const rows = result.response?.result?.rows || [];
  return {
    rows: rows.map(row => row.map(sqlValue)),
    changes: result.response?.result?.affected_row_count || 0
  };
}

async function ensureSchema(env) {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      const statements = [
        "CREATE TABLE IF NOT EXISTS accounts (id TEXT PRIMARY KEY, github_user_id TEXT NOT NULL UNIQUE, github_login TEXT NOT NULL, avatar_url TEXT, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)",
        "CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, account_id TEXT NOT NULL, expires_at INTEGER NOT NULL, created_at INTEGER NOT NULL, revoked_at INTEGER)",
        "CREATE INDEX IF NOT EXISTS sessions_account_idx ON sessions(account_id)",
        "CREATE TABLE IF NOT EXISTS sync_records (account_id TEXT NOT NULL, collection TEXT NOT NULL, record_id TEXT NOT NULL, payload TEXT NOT NULL, revision INTEGER NOT NULL, updated_at INTEGER NOT NULL, deleted_at INTEGER, PRIMARY KEY(account_id,collection,record_id))",
        "CREATE INDEX IF NOT EXISTS sync_updated_idx ON sync_records(account_id,updated_at,collection,record_id)",
        "CREATE TABLE IF NOT EXISTS auth_rate_limits (bucket TEXT PRIMARY KEY, window_start INTEGER NOT NULL, hits INTEGER NOT NULL)",
        "CREATE TABLE IF NOT EXISTS sync_records_v2 (account_id TEXT NOT NULL, collection TEXT NOT NULL, record_id TEXT NOT NULL, ciphertext TEXT NOT NULL, nonce TEXT NOT NULL, key_id TEXT NOT NULL, schema_version INTEGER NOT NULL, revision INTEGER NOT NULL, updated_at INTEGER NOT NULL, deleted_at INTEGER, PRIMARY KEY(account_id,collection,record_id))",
        "CREATE INDEX IF NOT EXISTS sync_v2_updated_idx ON sync_records_v2(account_id,updated_at,collection,record_id)"
      ];
      for (const statement of statements) await query(env, statement);
      const columns = await query(env, "PRAGMA table_info(accounts)");
      const existing = new Set(columns.rows.map(row => row[1]));
      const additions = [
        ["username", "TEXT"],
        ["password_salt", "TEXT"],
        ["password_hash", "TEXT"],
        ["password_iterations", "INTEGER"]
      ];
      for (const [name, type] of additions) {
        if (!existing.has(name)) await query(env, "ALTER TABLE accounts ADD COLUMN " + name + " " + type);
      }
      await query(env, "CREATE UNIQUE INDEX IF NOT EXISTS accounts_username_uq ON accounts(username) WHERE username IS NOT NULL");
    })().catch(error => {
      schemaPromise = null;
      throw error;
    });
  }
  return schemaPromise;
}

async function createSession(env, accountId) {
  const raw = token(48);
  const now = Date.now();
  await query(env,
    "INSERT INTO sessions (token_hash,account_id,expires_at,created_at,revoked_at) VALUES (?,?,?,?,NULL)",
    [T(await hash(raw)), T(accountId), I(now + SESSION_TTL_SECONDS * 1000), I(now)]
  );
  return raw;
}

async function currentAccount(request, env) {
  const authorization = request.headers.get("authorization") || "";
  const raw = authorization.startsWith("Bearer ")
    ? authorization.slice(7)
    : getCookie(request, SESSION);
  if (!raw || raw.length < 32 || raw.length > 256) return null;
  const result = await query(env,
    "SELECT a.id,a.github_login,a.avatar_url,a.username,a.password_hash,a.github_user_id FROM sessions s JOIN accounts a ON a.id=s.account_id WHERE s.token_hash=? AND s.revoked_at IS NULL AND s.expires_at>?",
    [T(await hash(raw)), I(Date.now())]
  );
  if (!result.rows.length) return null;
  const row = result.rows[0];
  const methods = [];
  if (row[4]) methods.push("password");
  if (row[5] && !String(row[5]).startsWith("local:")) methods.push("github");
  return {
    id: row[0],
    login: row[3] || row[1],
    username: row[3],
    avatar: row[2],
    authMethods: methods
  };
}

async function readJSON(request, maxBytes = 32768) {
  const declared = Number(request.headers.get("content-length") || 0);
  if (declared > maxBytes) throw new Error("request_too_large");
  const text = await request.text();
  if (encoder.encode(text).length > maxBytes) throw new Error("request_too_large");
  try { return JSON.parse(text); } catch { throw new Error("invalid_json"); }
}

function normalizeUsername(value) {
  if (typeof value !== "string") return null;
  const username = value.trim().toLowerCase();
  return /^[a-z0-9][a-z0-9_.-]{2,31}$/.test(username) ? username : null;
}

function validatePassword(value) {
  if (typeof value !== "string") return false;
  const normalized = value.normalize("NFC");
  const length = [...normalized].length;
  return length >= 12 && length <= 1024 && encoder.encode(normalized).length <= 4096;
}

async function derivePassword(password, salt, iterations = PASSWORD_ITERATIONS) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password.normalize("NFC")), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations },
    key,
    256
  );
  return new Uint8Array(bits);
}

function constantTimeEqual(left, right) {
  if (!(left instanceof Uint8Array) || !(right instanceof Uint8Array)) return false;
  let difference = left.length ^ right.length;
  const length = Math.max(left.length, right.length);
  for (let i = 0; i < length; i++) difference |= (left[i % (left.length || 1)] || 0) ^ (right[i % (right.length || 1)] || 0);
  return difference === 0;
}

async function verifyPassword(password, saltText, hashText, iterations) {
  const salt = fromB64url(saltText);
  const expected = fromB64url(hashText);
  if (salt.length !== 16 || expected.length !== 32 || !Number.isSafeInteger(iterations) || iterations < 100000 || iterations > 2000000) {
    return false;
  }
  const actual = await derivePassword(password, salt, iterations);
  return constantTimeEqual(actual, expected);
}

async function rateLimit(env, scope, key, maxHits, windowMs) {
  const bucket = await hash(scope + "|" + key);
  const now = Date.now();
  const cutoff = now - windowMs;
  await query(env,
    "INSERT INTO auth_rate_limits (bucket,window_start,hits) VALUES (?,?,1) ON CONFLICT(bucket) DO UPDATE SET hits=CASE WHEN auth_rate_limits.window_start<=? THEN 1 ELSE auth_rate_limits.hits+1 END,window_start=CASE WHEN auth_rate_limits.window_start<=? THEN excluded.window_start ELSE auth_rate_limits.window_start END",
    [T(bucket), I(now), I(cutoff), I(cutoff)]
  );
  const result = await query(env, "SELECT hits FROM auth_rate_limits WHERE bucket=?", [T(bucket)]);
  return Number(result.rows[0]?.[0] || 0) <= maxHits;
}

async function applyAuthLimits(request, env, action, username) {
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  const config = action === "register"
    ? { ip: 20, username: 3 }
    : { ip: 60, username: 10 };
  const ipOK = await rateLimit(env, action + ":ip", ip, config.ip, 15 * 60 * 1000);
  const userOK = await rateLimit(env, action + ":username", username, config.username, 15 * 60 * 1000);
  return ipOK && userOK;
}

function setSessionCookie(headers, value) {
  headers.append("set-cookie", cookie(SESSION, value, SESSION_TTL_SECONDS));
}

async function register(request, env, headers) {
  await ensureSchema(env);
  const body = await readJSON(request);
  const username = normalizeUsername(body.username);
  if (!username || !validatePassword(body.password)) {
    return json({ ok: false, error: "invalid_registration", message: "نام کاربری باید ۳ تا ۳۲ نویسهٔ انگلیسی باشد و گذرواژه دست‌کم ۱۲ نویسه داشته باشد." }, 400, headers);
  }
  if (!(await applyAuthLimits(request, env, "register", username))) {
    return json({ ok: false, error: "rate_limited" }, 429, headers);
  }
  const exists = await query(env, "SELECT id FROM accounts WHERE username=?", [T(username)]);
  if (exists.rows.length) return json({ ok: false, error: "registration_unavailable", message: "امکان ساخت حساب با این نام کاربری وجود ندارد." }, 409, headers);

  const id = crypto.randomUUID();
  const salt = randomBytes(16);
  const derived = await derivePassword(body.password, salt);
  const now = Date.now();
  await query(env,
    "INSERT INTO accounts (id,github_user_id,github_login,avatar_url,created_at,updated_at,username,password_salt,password_hash,password_iterations) VALUES (?,?,?,?,?,?,?,?,?,?)",
    [T(id), T("local:" + id), T(username), N, I(now), I(now), T(username), T(b64url(salt)), T(b64url(derived)), I(PASSWORD_ITERATIONS)]
  );
  const session = await createSession(env, id);
  setSessionCookie(headers, session);
  return json({ ok: true, account: { id, login: username, username, avatar: null, authMethods: ["password"] } }, 201, headers);
}

async function login(request, env, headers) {
  await ensureSchema(env);
  const body = await readJSON(request);
  const username = normalizeUsername(body.username);
  if (!username || typeof body.password !== "string" || body.password.length > 1024) {
    return json({ ok: false, error: "invalid_credentials", message: "نام کاربری یا گذرواژه نادرست است." }, 401, headers);
  }
  if (!(await applyAuthLimits(request, env, "login", username))) {
    return json({ ok: false, error: "rate_limited" }, 429, headers);
  }
  const result = await query(env,
    "SELECT id,password_salt,password_hash,password_iterations,github_login,avatar_url FROM accounts WHERE username=?",
    [T(username)]
  );
  const row = result.rows[0];
  const salt = row?.[1] || b64url(new Uint8Array(16));
  const storedHash = row?.[2] || b64url(new Uint8Array(32));
  const iterations = Number(row?.[3] || PASSWORD_ITERATIONS);
  const valid = await verifyPassword(body.password, salt, storedHash, iterations);
  if (!row || !valid) {
    return json({ ok: false, error: "invalid_credentials", message: "نام کاربری یا گذرواژه نادرست است." }, 401, headers);
  }
  const session = await createSession(env, row[0]);
  setSessionCookie(headers, session);
  return json({ ok: true, account: { id: row[0], login: username, username, avatar: row[5], authMethods: ["password", ...(String((await query(env, "SELECT github_user_id FROM accounts WHERE id=?", [T(row[0])])).rows[0]?.[0] || "").startsWith("local:") ? [] : ["github"])] } }, 200, headers);
}

async function recentlyAuthenticated(request, env, accountId) {
  const authorization = request.headers.get("authorization") || "";
  const raw = authorization.startsWith("Bearer ")
    ? authorization.slice(7)
    : getCookie(request, SESSION);
  if (!raw) return false;
  const result = await query(env,
    "SELECT created_at FROM sessions WHERE token_hash=? AND account_id=? AND revoked_at IS NULL AND expires_at>?",
    [T(await hash(raw)), T(accountId), I(Date.now())]
  );
  return result.rows.length > 0 && Number(result.rows[0][0]) >= Date.now() - 10 * 60 * 1000;
}

async function deleteAccount(request, env, headers, account) {
  await ensureSchema(env);
  const body = await readJSON(request);
  if (typeof body.confirmUsername !== "string" ||
      body.confirmUsername.trim().toLowerCase() !== String(account.login).toLowerCase()) {
    return json({ ok: false, error: "confirmation_mismatch" }, 400, headers);
  }
  if (!(await recentlyAuthenticated(request, env, account.id))) {
    return json({ ok: false, error: "reauthentication_required", message: "برای حذف حساب، ابتدا دوباره وارد حساب شوید." }, 403, headers);
  }
  await query(env, "DELETE FROM sync_records_v2 WHERE account_id=?", [T(account.id)]);
  await query(env, "DELETE FROM sync_records WHERE account_id=?", [T(account.id)]);
  await query(env, "DELETE FROM sessions WHERE account_id=?", [T(account.id)]);
  await query(env, "DELETE FROM accounts WHERE id=?", [T(account.id)]);
  headers.append("set-cookie", clearCookie(SESSION));
  return json({ ok: true, deleted: true }, 200, headers);
}

async function changePassword(request, env, headers, account) {
  await ensureSchema(env);
  const body = await readJSON(request);
  if (!validatePassword(body.newPassword) || typeof body.currentPassword !== "string") {
    return json({ ok: false, error: "invalid_password" }, 400, headers);
  }
  const result = await query(env, "SELECT password_salt,password_hash,password_iterations FROM accounts WHERE id=?", [T(account.id)]);
  const row = result.rows[0];
  if (!row?.[0] || !row?.[1] || !(await verifyPassword(body.currentPassword, row[0], row[1], Number(row[2])))) {
    return json({ ok: false, error: "invalid_credentials" }, 401, headers);
  }
  const salt = randomBytes(16);
  const derived = await derivePassword(body.newPassword, salt);
  await query(env,
    "UPDATE accounts SET password_salt=?,password_hash=?,password_iterations=?,updated_at=? WHERE id=?",
    [T(b64url(salt)), T(b64url(derived)), I(PASSWORD_ITERATIONS), I(Date.now()), T(account.id)]
  );
  await query(env, "UPDATE sessions SET revoked_at=? WHERE account_id=? AND revoked_at IS NULL", [I(Date.now()), T(account.id)]);
  const session = await createSession(env, account.id);
  setSessionCookie(headers, session);
  return json({ ok: true }, 200, headers);
}

async function beginGitHubOAuth(request, env, headers) {
  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
    return json({ ok: false, error: "github_oauth_not_configured" }, 503, headers);
  }
  const url = new URL(request.url);
  const mode = url.searchParams.get("mode") === "link" ? "link" : "login";
  let linkAccount = null;
  if (mode === "link") {
    linkAccount = await currentAccount(request, env);
    if (!linkAccount) return json({ ok: false, error: "unauthorized" }, 401, headers);
  }
  const state = token(32);
  const verifier = token(32);
  const challenge = b64url(await sha256(verifier));
  const target = new URL("https://github.com/login/oauth/authorize");
  target.searchParams.set("client_id", env.GITHUB_CLIENT_ID);
  target.searchParams.set("redirect_uri", API_ORIGIN + "/auth/github/callback");
  target.searchParams.set("scope", "read:user");
  target.searchParams.set("state", state);
  target.searchParams.set("code_challenge", challenge);
  target.searchParams.set("code_challenge_method", "S256");

  headers.append("set-cookie", cookie(OAUTH_STATE, state, 600));
  headers.append("set-cookie", cookie(OAUTH_VERIFIER, verifier, 600));
  if (linkAccount) headers.append("set-cookie", cookie(OAUTH_LINK_ACCOUNT, linkAccount.id, 600));
  else headers.append("set-cookie", clearCookie(OAUTH_LINK_ACCOUNT));
  headers.set("location", target.toString());
  return new Response(null, { status: 302, headers });
}

async function githubCallback(request, env, headers) {
  const url = new URL(request.url);
  const state = url.searchParams.get("state");
  const savedState = getCookie(request, OAUTH_STATE);
  const code = url.searchParams.get("code");
  const verifier = getCookie(request, OAUTH_VERIFIER);
  const linkAccountId = getCookie(request, OAUTH_LINK_ACCOUNT);
  const clearOAuthCookies = () => {
    headers.append("set-cookie", clearCookie(OAUTH_STATE));
    headers.append("set-cookie", clearCookie(OAUTH_VERIFIER));
    headers.append("set-cookie", clearCookie(OAUTH_LINK_ACCOUNT));
  };
  if (!state || !savedState || state !== savedState || !code || !verifier) {
    clearOAuthCookies();
    return json({ ok: false, error: "oauth_state_invalid" }, 400, headers);
  }
  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
    clearOAuthCookies();
    return json({ ok: false, error: "github_oauth_not_configured" }, 503, headers);
  }

  const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { accept: "application/json", "content-type": "application/json" },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: API_ORIGIN + "/auth/github/callback",
      code_verifier: verifier
    })
  });
  const tokenData = await tokenResponse.json();
  if (!tokenResponse.ok || !tokenData.access_token) {
    clearOAuthCookies();
    return json({ ok: false, error: "github_token_exchange_failed" }, 502, headers);
  }
  const profileResponse = await fetch("https://api.github.com/user", {
    headers: {
      authorization: "Bearer " + tokenData.access_token,
      accept: "application/vnd.github+json",
      "user-agent": "AHM-Browser"
    }
  });
  if (!profileResponse.ok) {
    clearOAuthCookies();
    return json({ ok: false, error: "github_profile_failed" }, 502, headers);
  }
  const profile = await profileResponse.json();
  if (!profile.id || !profile.login) {
    clearOAuthCookies();
    return json({ ok: false, error: "github_profile_invalid" }, 502, headers);
  }

  await ensureSchema(env);
  const now = Date.now();
  const githubId = String(profile.id);
  let accountId;

  if (linkAccountId) {
    const current = await currentAccount(request, env);
    if (!current || current.id !== linkAccountId) {
      clearOAuthCookies();
      return json({ ok: false, error: "account_link_session_expired" }, 401, headers);
    }
    const owner = await query(env, "SELECT id FROM accounts WHERE github_user_id=?", [T(githubId)]);
    if (owner.rows.length && owner.rows[0][0] !== linkAccountId) {
      clearOAuthCookies();
      return json({ ok: false, error: "github_identity_already_linked" }, 409, headers);
    }
    const updated = await query(env,
      "UPDATE accounts SET github_user_id=?,github_login=?,avatar_url=?,updated_at=? WHERE id=? AND (github_user_id LIKE 'local:%' OR github_user_id=?)",
      [T(githubId), T(profile.login), T(profile.avatar_url || ""), I(now), T(linkAccountId), T(githubId)]
    );
    if (!updated.changes) {
      clearOAuthCookies();
      return json({ ok: false, error: "account_link_not_allowed" }, 409, headers);
    }
    accountId = linkAccountId;
  } else {
    const existing = await query(env, "SELECT id FROM accounts WHERE github_user_id=?", [T(githubId)]);
    if (existing.rows.length) {
      accountId = existing.rows[0][0];
      await query(env, "UPDATE accounts SET github_login=?,avatar_url=?,updated_at=? WHERE id=?",
        [T(profile.login), T(profile.avatar_url || ""), I(now), T(accountId)]);
    } else {
      accountId = crypto.randomUUID();
      await query(env,
        "INSERT INTO accounts (id,github_user_id,github_login,avatar_url,created_at,updated_at) VALUES (?,?,?,?,?,?)",
        [T(accountId), T(githubId), T(profile.login), T(profile.avatar_url || ""), I(now), I(now)]
      );
    }
  }

  const session = await createSession(env, accountId);
  clearOAuthCookies();
  setSessionCookie(headers, session);
  headers.set("location", API_ORIGIN + "/v1/me");
  return new Response(null, { status: 302, headers });
}

function encodeCursor(value) {
  return b64url(encoder.encode(JSON.stringify(value)));
}
function decodeCursor(value) {
  if (!value) return { t: 0, c: "", id: "" };
  try {
    const decoded = JSON.parse(new TextDecoder().decode(fromB64url(value)));
    if (!Number.isSafeInteger(decoded.t) || typeof decoded.c !== "string" || typeof decoded.id !== "string") throw new Error();
    return decoded;
  } catch {
    throw new Error("invalid_cursor");
  }
}

async function encryptedSync(request, env, headers, account, isPush) {
  await ensureSchema(env);
  const body = await readJSON(request, 1024 * 1024);
  if (isPush) {
    if (!Array.isArray(body.records) || body.records.length > 100) {
      return json({ ok: false, error: "invalid_records" }, 400, headers);
    }
    let saved = 0;
    for (const record of body.records) {
      if (!record || !COLLECTIONS.has(record.collection) ||
          typeof record.id !== "string" || !record.id || record.id.length > 200 ||
          typeof record.ciphertext !== "string" || record.ciphertext.length > 350000 ||
          typeof record.nonce !== "string" || typeof record.keyId !== "string" ||
          !/^[A-Za-z0-9_-]{1,64}$/.test(record.keyId) ||
          !Number.isSafeInteger(record.schemaVersion) || record.schemaVersion < 1 || record.schemaVersion > 100 ||
          !Number.isSafeInteger(record.revision) || record.revision < 1) {
        return json({ ok: false, error: "invalid_encrypted_record" }, 400, headers);
      }
      let nonce;
      try { nonce = fromB64url(record.nonce); } catch { return json({ ok: false, error: "invalid_nonce" }, 400, headers); }
      if (nonce.length !== 12) return json({ ok: false, error: "invalid_nonce" }, 400, headers);
      if (record.deleted !== true) {
        try {
          const ciphertext = fromB64url(record.ciphertext);
          if (ciphertext.length < 16 || ciphertext.length > 256 * 1024) return json({ ok: false, error: "invalid_ciphertext" }, 400, headers);
        } catch { return json({ ok: false, error: "invalid_ciphertext" }, 400, headers); }
      }
      const now = Date.now();
      const deletedAt = record.deleted === true ? I(now) : N;
      const result = await query(env,
        "INSERT INTO sync_records_v2 (account_id,collection,record_id,ciphertext,nonce,key_id,schema_version,revision,updated_at,deleted_at) VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(account_id,collection,record_id) DO UPDATE SET ciphertext=excluded.ciphertext,nonce=excluded.nonce,key_id=excluded.key_id,schema_version=excluded.schema_version,revision=excluded.revision,updated_at=excluded.updated_at,deleted_at=excluded.deleted_at WHERE excluded.revision>sync_records_v2.revision",
        [T(account.id), T(record.collection), T(record.id), T(record.deleted === true ? "" : record.ciphertext), T(record.nonce), T(record.keyId), I(record.schemaVersion), I(record.revision), I(now), deletedAt]
      );
      saved += result.changes ? 1 : 0;
    }
    return json({ ok: true, accepted: body.records.length, saved, encrypted: true }, 200, headers);
  }

  const cursor = decodeCursor(body.cursor);
  const limit = Number.isSafeInteger(body.limit) ? Math.min(Math.max(body.limit, 1), 500) : 200;
  const result = await query(env,
    "SELECT collection,record_id,ciphertext,nonce,key_id,schema_version,revision,updated_at,deleted_at FROM sync_records_v2 WHERE account_id=? AND (updated_at>? OR (updated_at=? AND (collection>? OR (collection=? AND record_id>?)))) ORDER BY updated_at,collection,record_id LIMIT ?",
    [T(account.id), I(cursor.t), I(cursor.t), T(cursor.c), T(cursor.c), T(cursor.id), I(limit)]
  );
  const rows = result.rows;
  const tail = rows[rows.length - 1];
  const nextCursor = tail
    ? encodeCursor({ t: tail[7], c: tail[0], id: tail[1] })
    : body.cursor || null;
  return json({
    ok: true,
    encrypted: true,
    records: rows.map(row => ({
      collection: row[0],
      id: row[1],
      ciphertext: row[2],
      nonce: row[3],
      keyId: row[4],
      schemaVersion: row[5],
      revision: row[6],
      updatedAt: row[7],
      deletedAt: row[8]
    })),
    nextCursor
  }, 200, headers);
}

async function legacySync(request, env, headers, account, isPush) {
  if (env.DISABLE_LEGACY_PLAINTEXT_SYNC === "true") {
    return json({ ok: false, error: "legacy_sync_disabled", message: "برای همگام‌سازی رمزگذاری‌شده از API نسخهٔ ۲ استفاده کنید." }, 410, headers);
  }
  await ensureSchema(env);
  const body = await readJSON(request, 1024 * 1024);
  if (isPush) {
    if (!Array.isArray(body.records) || body.records.length > 100) return json({ ok: false, error: "invalid_records" }, 400, headers);
    let saved = 0;
    for (const record of body.records) {
      if (!record || !COLLECTIONS.has(record.collection) || typeof record.id !== "string" ||
          !record.id || record.id.length > 200 || typeof record.payload !== "string" ||
          record.payload.length > 262144 || !Number.isSafeInteger(record.revision) || record.revision < 1) {
        return json({ ok: false, error: "invalid_record" }, 400, headers);
      }
      const now = Date.now();
      const deletedAt = record.deleted === true ? I(now) : N;
      const result = await query(env,
        "INSERT INTO sync_records (account_id,collection,record_id,payload,revision,updated_at,deleted_at) VALUES (?,?,?,?,?,?,?) ON CONFLICT(account_id,collection,record_id) DO UPDATE SET payload=excluded.payload,revision=excluded.revision,updated_at=excluded.updated_at,deleted_at=excluded.deleted_at WHERE excluded.revision>sync_records.revision",
        [T(account.id), T(record.collection), T(record.id), T(record.payload), I(record.revision), I(now), deletedAt]
      );
      saved += result.changes ? 1 : 0;
    }
    return json({ ok: true, accepted: body.records.length, saved, legacy: true }, 200, headers);
  }
  const cursor = decodeCursor(body.cursor);
  const limit = Number.isSafeInteger(body.limit) ? Math.min(Math.max(body.limit, 1), 500) : 200;
  const result = await query(env,
    "SELECT collection,record_id,payload,revision,updated_at,deleted_at FROM sync_records WHERE account_id=? AND (updated_at>? OR (updated_at=? AND (collection>? OR (collection=? AND record_id>?)))) ORDER BY updated_at,collection,record_id LIMIT ?",
    [T(account.id), I(cursor.t), I(cursor.t), T(cursor.c), T(cursor.c), T(cursor.id), I(limit)]
  );
  const rows = result.rows;
  const tail = rows[rows.length - 1];
  const nextCursor = tail ? encodeCursor({ t: tail[4], c: tail[0], id: tail[1] }) : body.cursor || null;
  return json({
    ok: true,
    legacy: true,
    records: rows.map(row => ({
      collection: row[0], id: row[1], payload: row[2],
      revision: row[3], updatedAt: row[4], deletedAt: row[5]
    })),
    nextCursor
  }, 200, headers);
}

async function handle(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;
  const headers = corsHeaders(request, env);
  if (request.method === "OPTIONS") {
    headers.set("access-control-allow-methods", "GET, POST, OPTIONS");
    headers.set("access-control-allow-headers", "content-type, authorization");
    headers.set("access-control-max-age", "86400");
    return new Response(null, { status: 204, headers });
  }

  if (request.method === "POST") {
    const origin = request.headers.get("origin");
    if (origin && !allowedOrigins(env).has(origin)) {
      return json({ ok: false, error: "origin_not_allowed" }, 403, headers);
    }
    if (!(request.headers.get("content-type") || "").toLowerCase().startsWith("application/json")) {
      return json({ ok: false, error: "json_required" }, 415, headers);
    }
  }

  if (path === "/" || path === "/health" || path === "/v1/health") {
    return json({
      ok: true,
      service: "AHM Browser API",
      version: "0.3.0",
      integrations: {
        turso: !!(env.TURSO_URL && env.TURSO_AUTH_TOKEN),
        githubOAuth: !!(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET)
      },
      capabilities: {
        usernamePassword: true,
        githubOAuth: true,
        encryptedSyncV2: true,
        legacyPlaintextSync: env.DISABLE_LEGACY_PLAINTEXT_SYNC !== "true"
      }
    }, 200, headers);
  }

  if (path === "/auth/github/start" && request.method === "GET") {
    try { return await beginGitHubOAuth(request, env, headers); }
    catch { return json({ ok: false, error: "oauth_start_failed" }, 503, headers); }
  }
  if (path === "/auth/github/callback" && request.method === "GET") {
    try { return await githubCallback(request, env, headers); }
    catch { return json({ ok: false, error: "oauth_callback_failed" }, 503, headers); }
  }

  if (path === "/v1/auth/register" && request.method === "POST") {
    try { return await register(request, env, headers); }
    catch (error) {
      const code = error.message === "request_too_large" ? 413 : 503;
      return json({ ok: false, error: code === 413 ? "request_too_large" : "registration_failed" }, code, headers);
    }
  }
  if (path === "/v1/auth/login" && request.method === "POST") {
    try { return await login(request, env, headers); }
    catch (error) {
      const code = error.message === "request_too_large" ? 413 : 503;
      return json({ ok: false, error: code === 413 ? "request_too_large" : "login_failed" }, code, headers);
    }
  }

  if (path === "/v1/me" && request.method === "GET") {
    try {
      const account = await currentAccount(request, env);
      return account ? json({ ok: true, account }, 200, headers) : json({ ok: false, error: "unauthorized" }, 401, headers);
    } catch { return json({ ok: false, error: "account_lookup_failed" }, 503, headers); }
  }

  if (path === "/v1/auth/logout" && request.method === "POST") {
    try {
      const authorization = request.headers.get("authorization") || "";
      const raw = authorization.startsWith("Bearer ") ? authorization.slice(7) : getCookie(request, SESSION);
      if (raw) await query(env, "UPDATE sessions SET revoked_at=? WHERE token_hash=?", [I(Date.now()), T(await hash(raw))]);
      headers.append("set-cookie", clearCookie(SESSION));
      return json({ ok: true }, 200, headers);
    } catch { return json({ ok: false, error: "logout_failed" }, 503, headers); }
  }

  if (path === "/v1/auth/logout-all" && request.method === "POST") {
    try {
      const account = await currentAccount(request, env);
      if (!account) return json({ ok: false, error: "unauthorized" }, 401, headers);
      await query(env, "UPDATE sessions SET revoked_at=? WHERE account_id=? AND revoked_at IS NULL", [I(Date.now()), T(account.id)]);
      headers.append("set-cookie", clearCookie(SESSION));
      return json({ ok: true }, 200, headers);
    } catch { return json({ ok: false, error: "logout_failed" }, 503, headers); }
  }

  if (path === "/v1/account/delete" && request.method === "POST") {
    try {
      const account = await currentAccount(request, env);
      if (!account) return json({ ok: false, error: "unauthorized" }, 401, headers);
      return await deleteAccount(request, env, headers, account);
    } catch (error) {
      const code = error.message === "request_too_large" ? 413 : 503;
      return json({ ok: false, error: code === 413 ? "request_too_large" : "account_deletion_failed" }, code, headers);
    }
  }

  if (path === "/v1/auth/password/change" && request.method === "POST") {
    try {
      const account = await currentAccount(request, env);
      if (!account) return json({ ok: false, error: "unauthorized" }, 401, headers);
      return await changePassword(request, env, headers, account);
    } catch { return json({ ok: false, error: "password_change_failed" }, 503, headers); }
  }

  if (path === "/v2/sync/push" && request.method === "POST") {
    try {
      const account = await currentAccount(request, env);
      if (!account) return json({ ok: false, error: "unauthorized" }, 401, headers);
      return await encryptedSync(request, env, headers, account, true);
    } catch (error) {
      const code = error.message === "request_too_large" ? 413 : 503;
      return json({ ok: false, error: code === 413 ? "request_too_large" : "encrypted_sync_failed" }, code, headers);
    }
  }
  if (path === "/v2/sync/pull" && request.method === "POST") {
    try {
      const account = await currentAccount(request, env);
      if (!account) return json({ ok: false, error: "unauthorized" }, 401, headers);
      return await encryptedSync(request, env, headers, account, false);
    } catch {
      return json({ ok: false, error: "encrypted_sync_failed" }, 503, headers);
    }
  }

  if ((path === "/v1/sync/push" || path === "/v1/sync/pull") && request.method === "POST") {
    try {
      const account = await currentAccount(request, env);
      if (!account) return json({ ok: false, error: "unauthorized" }, 401, headers);
      return await legacySync(request, env, headers, account, path.endsWith("/push"));
    } catch {
      return json({ ok: false, error: "sync_failed" }, 503, headers);
    }
  }

  return json({ ok: false, error: "not_found" }, 404, headers);
}

export default {
  async fetch(request, env) {
    try { return await handle(request, env); }
    catch { return json({ ok: false, error: "internal_error" }, 500); }
  }
};
