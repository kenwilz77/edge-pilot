// Production server for the built site. The TanStack Start build emits a portable
// fetch handler (dist/server/server.js) plus static client assets (dist/client);
// this wraps them in a Bun server on port 3000 — static files first, SSR for the
// rest. Run `bun run build` before starting. Restart it with `bun run publish`.
//
// Starting a new instance supersedes the old one: it frees the port no matter
// which user owns the current server (provisioning starts it as `engine`; a team
// member's `bun run publish` runs as their own user), so publish never collides
// with an already-running server. Every sandbox user has passwordless sudo, so
// the takeover works across user boundaries.
import handler from "./dist/server/server.js";

// ─── Inline API Handler ───
import { execSync } from "node:child_process";
import * as crypto from "node:crypto";

function db(sql: string): any[] {
  const result = execSync(`team-db ${JSON.stringify(sql)}`, { encoding: "utf-8", timeout: 30_000 });
  return JSON.parse(result);
}

function getAuthUser(token: string | null) {
  if (!token) return null;
  const rows = db(`SELECT u.id,u.email,u.name,u.tier FROM users u JOIN sessions s ON u.id=s.user_id WHERE s.token='${token.replace(/'/g,"''")}' AND s.expires_at>datetime('now')`);
  return rows.length > 0 ? rows[0] : null;
}

function json(data: any, status = 200) { return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } }); }
function error(msg: string, status = 400) { return json({ error: msg }, status); }

async function handleAPI(req: Request): Promise<Response | null> {
  const url = new URL(req.url), path = url.pathname, method = req.method;
  try {
    if (method === "OPTIONS") return new Response(null, { headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE", "Access-Control-Allow-Headers": "Content-Type" } });

    // Auth
    if (path === "/api/auth/signup" && method === "POST") {
      const { email, password, name } = await req.json() as any;
      if (!email || !password || !name) return error("email, password, and name required");
      if (password.length < 8) return error("Password must be at least 8 chars");
      if (db(`SELECT id FROM users WHERE email='${email.replace(/'/g,"''")}'`).length > 0) return error("Email exists", 409);
      const salt = crypto.randomBytes(32).toString("hex"), hash = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
      const id = crypto.randomBytes(16).toString("hex"), token = crypto.randomBytes(48).toString("hex");
      const expiresAt = new Date(Date.now() + 604800000).toISOString();
      db(`INSERT INTO users(id,email,name,password_hash,tier) VALUES('${id}','${email.replace(/'/g,"''")}','${name.replace(/'/g,"''")}','${salt}:${hash}','basic')`);
      db(`INSERT INTO sessions(id,user_id,token,expires_at) VALUES('${crypto.randomBytes(16).toString("hex")}','${id}','${token}','${expiresAt}')`);
      return json({ user: { id, email, name, tier: "basic" }, session: { token, expires_at: expiresAt } }, 201);
    }
    if (path === "/api/auth/login" && method === "POST") {
      const { email, password } = await req.json() as any;
      const users = db(`SELECT * FROM users WHERE email='${email.replace(/'/g,"''")}'`);
      if (!users.length) return error("Invalid credentials", 401);
      const [salt, hash] = users[0].password_hash.split(":");
      if (crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex") !== hash) return error("Invalid credentials", 401);
      const token = crypto.randomBytes(48).toString("hex"), expiresAt = new Date(Date.now() + 604800000).toISOString();
      db(`INSERT INTO sessions(id,user_id,token,expires_at) VALUES('${crypto.randomBytes(16).toString("hex")}','${users[0].id}','${token}','${expiresAt}')`);
      return json({ user: { id: users[0].id, email: users[0].email, name: users[0].name, tier: users[0].tier }, session: { token, expires_at: expiresAt } });
    }
    if (path === "/api/auth/me" && method === "GET") {
      const t = url.searchParams.get("token"), u = getAuthUser(t);
      return u ? json({ user: u }) : error("Not authenticated", 401);
    }

    // Leads
    if (path === "/api/leads" && method === "GET") {
      const t = url.searchParams.get("token"), u = getAuthUser(t);
      if (!u) return error("Not authenticated", 401);
      const rows = db(`SELECT * FROM leads WHERE user_id='${u.id.replace(/'/g,"''")}' ORDER BY created_at DESC LIMIT ${parseInt(url.searchParams.get("limit")||"50")} OFFSET ${parseInt(url.searchParams.get("offset")||"0")}`);
      return json({ leads: rows });
    }
    if (path === "/api/leads" && method === "POST") {
      const { token, name, phone, email, address, source } = await req.json() as any;
      const u = getAuthUser(token);
      if (!u) return error("Not authenticated", 401);
      const id = crypto.randomBytes(16).toString("hex");
      db(`INSERT INTO leads(id,user_id,name,phone,email,address,source,status) VALUES('${id}','${u.id.replace(/'/g,"''")}','${(name||"").replace(/'/g,"''")}','${(phone||"").replace(/'/g,"''")}','${(email||"").replace(/'/g,"''")}','${(address||"").replace(/'/g,"''")}','${(source||"manual").replace(/'/g,"''")}','new')`);
      return json({ lead: { id, user_id: u.id, name, status: "new" } }, 201);
    }

    // Batch import
    if (path === "/api/leads/batch" && method === "POST") {
      const { token, leads } = await req.json() as any;
      const u = getAuthUser(token);
      if (!u) return error("Not authenticated", 401);
      if (!Array.isArray(leads)) return error("leads array required");
      let imported = 0, errs: string[] = [];
      for (let i = 0; i < leads.length; i++) {
        try {
          const l = leads[i];
          if (!l.name && !l.phone) { errs.push(`Row ${i+1}: missing name/phone`); continue; }
          db(`INSERT INTO leads(id,user_id,name,phone,email,address,source,status) VALUES('${crypto.randomBytes(16).toString("hex")}','${u.id.replace(/'/g,"''")}','${(l.name||"").replace(/'/g,"''")}','${(l.phone||"").replace(/'/g,"''")}','${(l.email||"").replace(/'/g,"''")}','${(l.address||"").replace(/'/g,"''")}','csv','new')`);
          imported++;
        } catch(e: any) { errs.push(`Row ${i+1}: ${e.message}`); }
      }
      return json({ imported, errors: errs, total: leads.length }, 201);
    }

    // Conversations
    if (path === "/api/conversations" && method === "POST") {
      const { token, lead_id, transcript, questions_answers, motivation_level, timeline, property_condition } = await req.json() as any;
      const u = getAuthUser(token);
      if (!u) return error("Not authenticated", 401);
      if (!lead_id) return error("lead_id required");
      const id = crypto.randomBytes(16).toString("hex");
      db(`INSERT INTO conversations(id,lead_id,user_id,transcript,questions_answers,motivation_level,timeline,property_condition) VALUES('${id}','${lead_id.replace(/'/g,"''")}','${u.id.replace(/'/g,"''")}','${(transcript||"").replace(/'/g,"''")}','${JSON.stringify(questions_answers||{}).replace(/'/g,"''")}',${motivation_level||0},'${(timeline||"").replace(/'/g,"''")}','${(property_condition||"").replace(/'/g,"''")}')`);
      return json({ conversation: { id, lead_id, user_id: u.id } }, 201);
    }
  } catch(e: any) { return error(e.message||"Internal error", 500); }
  return null;
}

// Pinned, NOT read from the environment. The published preview URL
// (<label>.<PUBLIC_SITE_DOMAIN>) is reverse-proxied to 0.0.0.0:3000 inside the
// sandbox, so the default site MUST bind there. Bun auto-loads .env files, so
// honouring process.env.PORT/HOST would let a stray env var or a .env in the site
// dir silently move the site off :3000 (or onto loopback) and break the public URL.
const PORT = 3000;
const HOST = "0.0.0.0";
const CLIENT_DIR = `${import.meta.dir}/dist/client`;

// Free PORT regardless of which user owns the current listener. lsof runs under
// sudo so it can see (and the kill can signal) a process owned by another user;
// the loop waits for the socket to actually release before we bind.
const freePort =
  `for _ in $(seq 1 25); do ` +
  `pids=$(lsof -t -iTCP:${String(PORT)} -sTCP:LISTEN 2>/dev/null || true); ` +
  `if [ -z "$pids" ]; then exit 0; fi; ` +
  `kill $pids 2>/dev/null || true; sleep 0.2; ` +
  `done`;

// Take over the port, re-freeing and retrying if another publish grabbed it in the
// gap between freeing and binding (last publish wins). Bun.serve throws EADDRINUSE
// synchronously, so without this a raced publish would die while the shell already
// reported success.
for (let attempt = 1; ; attempt++) {
  await Bun.$`sudo sh -c ${freePort}`.quiet().nothrow();
  try {
    Bun.serve({
      port: PORT,
      hostname: HOST,
      async fetch(req) {
        const { pathname } = new URL(req.url);

        // Handle API routes
        if (pathname.startsWith("/api/")) {
          const apiRes = await handleAPI(req);
          if (apiRes) return apiRes;
        }

        if (pathname !== "/") {
          const file = Bun.file(CLIENT_DIR + pathname);
          if (await file.exists()) return new Response(file);
        }
        return (
          handler as { fetch: (r: Request) => Response | Promise<Response> }
        ).fetch(req);
      },
    });
    break;
  } catch (err) {
    if (attempt >= 10) throw err;
    await Bun.sleep(200);
  }
}

console.log(`team-site serving on http://${HOST}:${String(PORT)}`);
