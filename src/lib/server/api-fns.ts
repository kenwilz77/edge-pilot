// Edge Pilot API Server Functions
// These are callable from the client via useServerFn()
import { createServerFn } from "@tanstack/react-start";
import {
  registerUser,
  authenticateUser,
  createSession,
  getSession,
  deleteSession,
  getAuthenticatedUser,
  getUserById,
  getUserByEmail,
  getTokenFromRequest,
} from "./auth";
import { db, dbExec } from "./db";
import * as crypto from "node:crypto";

/* ─── Auth API ─── */

export const apiSignup = createServerFn({ method: "POST" }).handler(async (data: unknown) => {
  const { email, password, name, tier } = data as { email: string; password: string; name: string; tier?: string };
  if (!email || !password || !name) throw new Error("email, password, and name are required");
  if (password.length < 8) throw new Error("Password must be at least 8 characters");
  const validTiers = ["basic", "pro"];
  const user = registerUser(email, password, name, tier && validTiers.includes(tier) ? tier : "basic");
  const session = createSession(user.id);
  return { user: { id: user.id, email: user.email, name: user.name, tier: user.tier }, session: { token: session.token, expires_at: session.expires_at } };
});

export const apiLogin = createServerFn({ method: "POST" }).handler(async (data: unknown) => {
  const { email, password } = data as { email: string; password: string };
  if (!email || !password) throw new Error("email and password are required");
  const user = authenticateUser(email, password);
  const session = createSession(user.id);
  return { user: { id: user.id, email: user.email, name: user.name, tier: user.tier }, session: { token: session.token, expires_at: session.expires_at } };
});

export const apiLogout = createServerFn({ method: "POST" }).handler(async (data: unknown) => {
  const { token } = data as { token: string };
  if (token) deleteSession(token);
  return { success: true };
});

export const apiMe = createServerFn({ method: "GET" }).handler(async (data: unknown) => {
  const { token } = data as { token: string };
  if (!token) throw new Error("Not authenticated");
  const session = getSession(token);
  if (!session) throw new Error("Not authenticated");
  const user = getUserById(session.user_id);
  if (!user) throw new Error("Not authenticated");
  return { user: { id: user.id, email: user.email, name: user.name, tier: user.tier, created_at: user.created_at } };
});

/* ─── Leads API ─── */

export const apiGetLeads = createServerFn({ method: "GET" }).handler(async (data: unknown) => {
  const { token, status, limit, offset } = data as { token: string; status?: string; limit?: number; offset?: number };
  const user = getAuthenticatedUser(new Request("http://localhost", { headers: { cookie: `session_token=${token}` } }));
  if (!user) throw new Error("Not authenticated");
  let sql = `SELECT * FROM leads WHERE user_id = '${user.id.replace(/'/g, "''")}'`;
  if (status) sql += ` AND status = '${status.replace(/'/g, "''")}'`;
  sql += ` ORDER BY created_at DESC LIMIT ${limit || 50} OFFSET ${offset || 0}`;
  return { leads: db(sql) };
});

export const apiCreateLead = createServerFn({ method: "POST" }).handler(async (data: unknown) => {
  const { token, ...body } = data as { token: string; name: string; phone?: string; email?: string; address?: string; source?: string };
  const user = getAuthenticatedUser(new Request("http://localhost", { headers: { cookie: `session_token=${token}` } }));
  if (!user) throw new Error("Not authenticated");
  const id = crypto.randomBytes(16).toString("hex");
  dbExec(`INSERT INTO leads (id, user_id, name, phone, email, address, source, status) VALUES ('${id}', '${user.id.replace(/'/g, "''")}', '${(body.name || "").replace(/'/g, "''")}', '${(body.phone || "").replace(/'/g, "''")}', '${(body.email || "").replace(/'/g, "''")}', '${(body.address || "").replace(/'/g, "''")}', '${(body.source || "manual").replace(/'/g, "''")}', 'new')`);
  return { lead: { id, user_id: user.id, ...body, status: "new" } };
});

/* ─── Investors API ─── */

export const apiGetInvestors = createServerFn({ method: "GET" }).handler(async (data: unknown) => {
  const { token, limit, offset } = data as { token: string; limit?: number; offset?: number };
  const user = getAuthenticatedUser(new Request("http://localhost", { headers: { cookie: `session_token=${token}` } }));
  if (!user) throw new Error("Not authenticated");
  const rows = db(`SELECT * FROM investors WHERE user_id = '${user.id.replace(/'/g, "''")}' ORDER BY created_at DESC LIMIT ${limit || 50} OFFSET ${offset || 0}`);
  return { investors: rows };
});

export const apiCreateInvestor = createServerFn({ method: "POST" }).handler(async (data: unknown) => {
  const { token, ...body } = data as { token: string; name: string; email?: string; phone?: string; criteria?: Record<string, unknown> };
  const user = getAuthenticatedUser(new Request("http://localhost", { headers: { cookie: `session_token=${token}` } }));
  if (!user) throw new Error("Not authenticated");
  if (!body.name) throw new Error("name is required");
  const id = crypto.randomBytes(16).toString("hex");
  const criteria = JSON.stringify(body.criteria || {});
  dbExec(`INSERT INTO investors (id, user_id, name, email, phone, criteria) VALUES ('${id}', '${user.id.replace(/'/g, "''")}', '${body.name.replace(/'/g, "''")}', '${(body.email || "").replace(/'/g, "''")}', '${(body.phone || "").replace(/'/g, "''")}', '${criteria.replace(/'/g, "''")}')`);
  return { investor: { id, user_id: user.id, name: body.name } };
});

/* ─── Contracts API ─── */

export const apiGetContracts = createServerFn({ method: "GET" }).handler(async (data: unknown) => {
  const { token, status, limit, offset } = data as { token: string; status?: string; limit?: number; offset?: number };
  const user = getAuthenticatedUser(new Request("http://localhost", { headers: { cookie: `session_token=${token}` } }));
  if (!user) throw new Error("Not authenticated");
  let sql = `SELECT * FROM contracts WHERE user_id = '${user.id.replace(/'/g, "''")}'`;
  if (status) sql += ` AND status = '${status.replace(/'/g, "''")}'`;
  sql += ` ORDER BY created_at DESC LIMIT ${limit || 50} OFFSET ${offset || 0}`;
  return { contracts: db(sql) };
});

export const apiCreateContract = createServerFn({ method: "POST" }).handler(async (data: unknown) => {
  const { token, ...body } = data as { token: string; lead_id: string; template?: string; pre_filled_data?: Record<string, unknown> };
  const user = getAuthenticatedUser(new Request("http://localhost", { headers: { cookie: `session_token=${token}` } }));
  if (!user) throw new Error("Not authenticated");
  if (!body.lead_id) throw new Error("lead_id is required");
  const id = crypto.randomBytes(16).toString("hex");
  const template = body.template || "assignment";
  const preFilled = JSON.stringify(body.pre_filled_data || {});
  dbExec(`INSERT INTO contracts (id, user_id, lead_id, template, pre_filled_data, status) VALUES ('${id}', '${user.id.replace(/'/g, "''")}', '${body.lead_id.replace(/'/g, "''")}', '${template.replace(/'/g, "''")}', '${preFilled.replace(/'/g, "''")}', 'draft')`);
  return { contract: { id, user_id: user.id, lead_id: body.lead_id, template, status: "draft" } };
});

/* ─── Deals API ─── */

export const apiGetDeals = createServerFn({ method: "GET" }).handler(async (data: unknown) => {
  const { token, status, limit, offset } = data as { token: string; status?: string; limit?: number; offset?: number };
  const user = getAuthenticatedUser(new Request("http://localhost", { headers: { cookie: `session_token=${token}` } }));
  if (!user) throw new Error("Not authenticated");
  let sql = `SELECT d.*, i.name as investor_name, i.email as investor_email FROM deals d LEFT JOIN investors i ON d.investor_id = i.id WHERE d.user_id = '${user.id.replace(/'/g, "''")}'`;
  if (status) sql += ` AND d.status = '${status.replace(/'/g, "''")}'`;
  sql += ` ORDER BY d.created_at DESC LIMIT ${limit || 50} OFFSET ${offset || 0}`;
  return { deals: db(sql) };
});

export const apiCreateDeal = createServerFn({ method: "POST" }).handler(async (data: unknown) => {
  const { token, ...body } = data as { token: string; contract_id: string; offer_price: number; assignment_fee?: number; investor_id?: string };
  const user = getAuthenticatedUser(new Request("http://localhost", { headers: { cookie: `session_token=${token}` } }));
  if (!user) throw new Error("Not authenticated");
  if (!body.contract_id || !body.offer_price) throw new Error("contract_id and offer_price are required");
  const id = crypto.randomBytes(16).toString("hex");
  const investorId = body.investor_id ? `'${body.investor_id.replace(/'/g, "''")}'` : "NULL";
  dbExec(`INSERT INTO deals (id, contract_id, user_id, offer_price, assignment_fee, investor_id, status) VALUES ('${id}', '${body.contract_id.replace(/'/g, "''")}', '${user.id.replace(/'/g, "''")}', ${body.offer_price}, ${body.assignment_fee || 0}, ${investorId}, 'pending')`);
  return { deal: { id, contract_id: body.contract_id, user_id: user.id, offer_price: body.offer_price, status: "pending" } };
});

/* ─── Conversations API ─── */

export const apiGetConversations = createServerFn({ method: "GET" }).handler(async (data: unknown) => {
  const { token, lead_id, limit, offset } = data as { token: string; lead_id?: string; limit?: number; offset?: number };
  const user = getAuthenticatedUser(new Request("http://localhost", { headers: { cookie: `session_token=${token}` } }));
  if (!user) throw new Error("Not authenticated");
  let sql = `SELECT * FROM conversations WHERE user_id = '${user.id.replace(/'/g, "''")}'`;
  if (lead_id) sql += ` AND lead_id = '${lead_id.replace(/'/g, "''")}'`;
  sql += ` ORDER BY created_at DESC LIMIT ${limit || 50} OFFSET ${offset || 0}`;
  return { conversations: db(sql) };
});

export const apiCreateConversation = createServerFn({ method: "POST" }).handler(async (data: unknown) => {
  const { token, ...body } = data as { token: string; lead_id: string; transcript?: string; questions_answers?: string; motivation_level?: number; timeline?: string; property_condition?: string };
  const user = getAuthenticatedUser(new Request("http://localhost", { headers: { cookie: `session_token=${token}` } }));
  if (!user) throw new Error("Not authenticated");
  if (!body.lead_id) throw new Error("lead_id is required");
  const id = crypto.randomBytes(16).toString("hex");
  dbExec(`INSERT INTO conversations (id, lead_id, user_id, transcript, questions_answers, motivation_level, timeline, property_condition) VALUES ('${id}', '${body.lead_id.replace(/'/g, "''")}', '${user.id.replace(/'/g, "''")}', '${(body.transcript || "").replace(/'/g, "''")}', '${(body.questions_answers || "{}").replace(/'/g, "''")}', ${body.motivation_level ?? 0}, '${(body.timeline || "").replace(/'/g, "''")}', '${(body.property_condition || "").replace(/'/g, "''")}')`);
  return { conversation: { id, lead_id: body.lead_id, user_id: user.id } };
});

/* ─── Contacts API ─── */

export const apiGetContacts = createServerFn({ method: "GET" }).handler(async (data: unknown) => {
  const { token, type, limit, offset } = data as { token: string; type?: string; limit?: number; offset?: number };
  const user = getAuthenticatedUser(new Request("http://localhost", { headers: { cookie: `session_token=${token}` } }));
  if (!user) throw new Error("Not authenticated");
  let sql = `SELECT * FROM contacts WHERE user_id = '${user.id.replace(/'/g, "''")}'`;
  if (type) sql += ` AND type = '${type.replace(/'/g, "''")}'`;
  sql += ` ORDER BY created_at DESC LIMIT ${limit || 50} OFFSET ${offset || 0}`;
  return { contacts: db(sql) };
});

export const apiCreateContact = createServerFn({ method: "POST" }).handler(async (data: unknown) => {
  const { token, ...body } = data as { token: string; type: string; name: string; phone?: string; email?: string; notes?: string };
  const user = getAuthenticatedUser(new Request("http://localhost", { headers: { cookie: `session_token=${token}` } }));
  if (!user) throw new Error("Not authenticated");
  const validTypes = ["lender", "attorney", "title", "inspector", "contractor", "other"];
  const type = validTypes.includes(body.type) ? body.type : "other";
  const id = crypto.randomBytes(16).toString("hex");
  dbExec(`INSERT INTO contacts (id, user_id, type, name, phone, email, notes) VALUES ('${id}', '${user.id.replace(/'/g, "''")}', '${type.replace(/'/g, "''")}', '${(body.name || "").replace(/'/g, "''")}', '${(body.phone || "").replace(/'/g, "''")}', '${(body.email || "").replace(/'/g, "''")}', '${(body.notes || "").replace(/'/g, "''")}')`);
  return { contact: { id, user_id: user.id, type, name: body.name } };
});