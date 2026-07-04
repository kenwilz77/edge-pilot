// Edge Pilot Authentication Server Utilities
import { db, dbOne, dbExec } from "./db";
import * as crypto from "node:crypto";

const SALT_LENGTH = 32;
const KEY_LENGTH = 64;
const HASH_ITERATIONS = 100_000;
const DIGEST = "sha512";
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export interface User {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  tier: "basic" | "pro" | "combo" | "combo_pro";
  created_at: string;
}

export interface Session {
  id: string;
  user_id: string;
  token: string;
  expires_at: string;
}

// Tiers and their capabilities
export const TIER_LIMITS: Record<string, { maxUsers: number; powerDialer: boolean; apiAccess: boolean; priority: boolean }> = {
  basic: { maxUsers: 3, powerDialer: false, apiAccess: false, priority: false },
  pro: { maxUsers: 5, powerDialer: true, apiAccess: true, priority: true },
};

/**
 * Hash a password using PBKDF2 with a random salt.
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(SALT_LENGTH).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, HASH_ITERATIONS, KEY_LENGTH, DIGEST).toString("hex");
  return `${salt}:${hash}`;
}

/**
 * Verify a password against a stored hash.
 */
export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const verify = crypto.pbkdf2Sync(password, salt, HASH_ITERATIONS, KEY_LENGTH, DIGEST).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(verify), Buffer.from(hash));
}

/**
 * Generate a cryptographically random session token.
 */
function generateToken(): string {
  return crypto.randomBytes(48).toString("hex");
}

/**
 * Create a new session for a user.
 */
export function createSession(userId: string): Session {
  const token = generateToken();
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS).toISOString();
  const id = crypto.randomBytes(16).toString("hex");
  dbExec(`INSERT INTO sessions (id, user_id, token, expires_at) VALUES ('${id}', '${userId}', '${token}', '${expiresAt}')`);
  return { id, user_id: userId, token, expires_at: expiresAt };
}

/**
 * Look up a session by token. Returns null if invalid/expired.
 */
export function getSession(token: string): Session | null {
  const session = dbOne<Session>(`SELECT * FROM sessions WHERE token = '${token.replace(/'/g, "''")}' AND expires_at > datetime('now')`);
  return session;
}

/**
 * Delete a session (logout).
 */
export function deleteSession(token: string): void {
  dbExec(`DELETE FROM sessions WHERE token = '${token.replace(/'/g, "''")}'`);
}

/**
 * Get user by ID.
 */
export function getUserById(id: string): User | null {
  return dbOne<User>(`SELECT * FROM users WHERE id = '${id.replace(/'/g, "''")}'`);
}

/**
 * Get user by email.
 */
export function getUserByEmail(email: string): User | null {
  return dbOne<User>(`SELECT * FROM users WHERE email = '${email.replace(/'/g, "''")}'`);
}

/**
 * Register a new user. Returns the user or throws on duplicate email.
 */
export function registerUser(email: string, password: string, name: string, tier: string = "basic"): User {
  const existing = getUserByEmail(email);
  if (existing) {
    throw new Error("Email already registered");
  }
  const passwordHash = hashPassword(password);
  const id = crypto.randomBytes(16).toString("hex");
  dbExec(
    `INSERT INTO users (id, email, name, password_hash, tier) VALUES ('${id}', '${email.replace(/'/g, "''")}', '${name.replace(/'/g, "''")}', '${passwordHash}', '${tier}')`
  );
  return getUserById(id)!;
}

/**
 * Authenticate a user by email and password. Returns the user or throws.
 */
export function authenticateUser(email: string, password: string): User {
  const user = getUserByEmail(email);
  if (!user) {
    throw new Error("Invalid email or password");
  }
  if (!verifyPassword(password, user.password_hash)) {
    throw new Error("Invalid email or password");
  }
  return user;
}

/**
 * Extract the session token from a Request's cookies.
 */
export function getTokenFromRequest(request: Request): string | null {
  const cookie = request.headers.get("cookie") || "";
  const match = cookie.match(/(?:^|;\s*)session_token=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

/**
 * Get the authenticated user from a request. Returns null if not authenticated.
 */
export function getAuthenticatedUser(request: Request): User | null {
  const token = getTokenFromRequest(request);
  if (!token) return null;
  const session = getSession(token);
  if (!session) return null;
  return getUserById(session.user_id);
}

/**
 * Require a specific tier. Throws if user doesn't have sufficient access.
 */
export function requireTier(user: User, minTier: string): void {
  const tierOrder = ["basic", "pro"];
  const userIdx = tierOrder.indexOf(user.tier);
  const requiredIdx = tierOrder.indexOf(minTier);
  if (userIdx < 0 || userIdx < requiredIdx) {
    throw new Error(`This feature requires the ${minTier} tier or higher`);
  }
}