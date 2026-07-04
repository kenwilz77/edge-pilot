// Edge Pilot Production API Handler — JS version for serve.ts
// Uses team-db CLI for all database operations
const { execSync } = require("node:child_process");
const crypto = require("node:crypto");

function db(sql) {
  const result = execSync(`team-db ${JSON.stringify(sql)}`, { encoding: "utf-8", timeout: 30_000 });
  return JSON.parse(result);
}

function getAuthUser(token) {
  if (!token) return null;
  const rows = db(`SELECT u.id, u.email, u.name, u.tier FROM users u JOIN sessions s ON u.id = s.user_id WHERE s.token = '${token.replace(/'/g, "''")}' AND s.expires_at > datetime('now')`);
  return rows.length > 0 ? rows[0] : null;
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
}

function error(msg, status = 400) {
  return json({ error: msg }, status);
}

async function handleAPI(req) {
  const url = new URL(req.url);
  const path = url.pathname;
  const method = req.method;

  // CORS preflight
  if (method === "OPTIONS") {
    return new Response(null, { headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS", "Access-Control-Allow-Headers": "Content-Type,Authorization" } });
  }

  try {
    // ── Auth Routes ──
    if (path === "/api/auth/signup" && method === "POST") {
      const { email, password, name } = await req.json();
      if (!email || !password || !name) return error("email, password, and name are required");
      if (password.length < 8) return error("Password must be at least 8 characters");

      const existing = db(`SELECT id FROM users WHERE email = '${email.replace(/'/g, "''")}'`);
      if (existing.length > 0) return error("Email already registered", 409);

      const salt = crypto.randomBytes(32).toString("hex");
      const hash = crypto.pbkdf2Sync(password, salt, 100_000, 64, "sha512").toString("hex");
      const id = crypto.randomBytes(16).toString("hex");
      db(`INSERT INTO users (id, email, name, password_hash, tier) VALUES ('${id}', '${email.replace(/'/g, "''")}', '${name.replace(/'/g, "''")}', '${salt}:${hash}', 'basic')`);

      const token = crypto.randomBytes(48).toString("hex");
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
      db(`INSERT INTO sessions (id, user_id, token, expires_at) VALUES ('${crypto.randomBytes(16).toString("hex")}', '${id}', '${token}', '${expiresAt}')`);

      return json({ user: { id, email, name, tier: "basic" }, session: { token, expires_at: expiresAt } }, 201);
    }

    if (path === "/api/auth/login" && method === "POST") {
      const { email, password } = await req.json();
      if (!email || !password) return error("email and password are required");

      const users = db(`SELECT * FROM users WHERE email = '${email.replace(/'/g, "''")}'`);
      if (users.length === 0) return error("Invalid email or password", 401);

      const user = users[0];
      const [salt, hash] = user.password_hash.split(":");
      const verify = crypto.pbkdf2Sync(password, salt, 100_000, 64, "sha512").toString("hex");
      if (hash !== verify) return error("Invalid email or password", 401);

      const token = crypto.randomBytes(48).toString("hex");
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
      db(`INSERT INTO sessions (id, user_id, token, expires_at) VALUES ('${crypto.randomBytes(16).toString("hex")}', '${user.id}', '${token}', '${expiresAt}')`);

      return json({ user: { id: user.id, email: user.email, name: user.name, tier: user.tier }, session: { token, expires_at: expiresAt } });
    }

    if (path === "/api/auth/me" && method === "GET") {
      const token = url.searchParams.get("token");
      const user = getAuthUser(token);
      if (!user) return error("Not authenticated", 401);
      return json({ user });
    }

    // ── Leads Routes ──
    if (path === "/api/leads" && method === "GET") {
      const body = await req.json().catch(() => ({}));
      const token = url.searchParams.get("token") || body.token;
      const user = getAuthUser(token);
      if (!user) return error("Not authenticated", 401);
      const status = url.searchParams.get("status");
      const limit = parseInt(url.searchParams.get("limit") || "50");
      const offset = parseInt(url.searchParams.get("offset") || "0");
      let sql = `SELECT * FROM leads WHERE user_id = '${user.id.replace(/'/g, "''")}'`;
      if (status) sql += ` AND status = '${status.replace(/'/g, "''")}'`;
      sql += ` ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}`;
      return json({ leads: db(sql) });
    }

    if (path === "/api/leads" && method === "POST") {
      const { token, name, phone, email: lemail, address, source } = await req.json();
      const user = getAuthUser(token);
      if (!user) return error("Not authenticated", 401);
      const id = crypto.randomBytes(16).toString("hex");
      db(`INSERT INTO leads (id, user_id, name, phone, email, address, source, status) VALUES ('${id}', '${user.id.replace(/'/g, "''")}', '${(name || "").replace(/'/g, "''")}', '${(phone || "").replace(/'/g, "''")}', '${(lemail || "").replace(/'/g, "''")}', '${(address || "").replace(/'/g, "''")}', '${(source || "manual").replace(/'/g, "''")}', 'new')`);
      return json({ lead: { id, user_id: user.id, name, status: "new" } }, 201);
    }

    // Batch insert leads (for CSV import)
    if (path === "/api/leads/batch" && method === "POST") {
      const { token, leads } = await req.json();
      const user = getAuthUser(token);
      if (!user) return error("Not authenticated", 401);
      if (!Array.isArray(leads) || leads.length === 0) return error("leads array is required");

      const imported = [];
      const errors = [];
      for (let i = 0; i < leads.length; i++) {
        try {
          const l = leads[i];
          if (!l.name && !l.phone) { errors.push(`Row ${i + 1}: missing name and phone`); continue; }
          const id = crypto.randomBytes(16).toString("hex");
          db(`INSERT INTO leads (id, user_id, name, phone, email, address, source, status) VALUES ('${id}', '${user.id.replace(/'/g, "''")}', '${(l.name || "").replace(/'/g, "''")}', '${(l.phone || "").replace(/'/g, "''")}', '${(l.email || "").replace(/'/g, "''")}', '${(l.address || "").replace(/'/g, "''")}', 'csv', 'new')`);
          imported.push(id);
        } catch (e) { errors.push(`Row ${i + 1}: ${e.message}`); }
      }
      return json({ imported: imported.length, errors, total: leads.length }, 201);
    }

    // ── Conversations Route ──
    if (path === "/api/conversations" && method === "POST") {
      const { token, lead_id, transcript, questions_answers, motivation_level, timeline, property_condition } = await req.json();
      const user = getAuthUser(token);
      if (!user) return error("Not authenticated", 401);
      if (!lead_id) return error("lead_id is required");
      const id = crypto.randomBytes(16).toString("hex");
      db(`INSERT INTO conversations (id, lead_id, user_id, transcript, questions_answers, motivation_level, timeline, property_condition) VALUES ('${id}', '${lead_id.replace(/'/g, "''")}', '${user.id.replace(/'/g, "''")}', '${(transcript || "").replace(/'/g, "''")}', '${JSON.stringify(questions_answers || {}).replace(/'/g, "''")}', ${motivation_level || 0}, '${(timeline || "").replace(/'/g, "''")}', '${(property_condition || "").replace(/'/g, "''")}')`);
      return json({ conversation: { id, lead_id, user_id: user.id } }, 201);
    }
  } catch (e) {
    return error(e.message || "Internal error", 500);
  }

  return null; // Not an API route
}

module.exports = { handleAPI };