import crypto from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

const COOKIE_NAME = "md_admin_session";

export type AiScope = "read" | "upload" | "write";

export interface TokenEntry {
  token: string;
  actor: string;
  scopes: AiScope[];
}

function getSecret(): string {
  return process.env.ADMIN_SESSION_SECRET || "maha-dan-panpaph-master-hub-secret-2026";
}

export function getPasscode(): string {
  return process.env.ADMIN_PASSCODE || "8888";
}

export function signSessionToken(payload: string): string {
  const sig = crypto.createHmac("sha256", getSecret()).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expected = crypto.createHmac("sha256", getSecret()).update(payload).digest("hex");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function parseAiSyncTokens(raw = process.env.AI_SYNC_TOKENS || ""): TokenEntry[] {
  if (!raw.trim()) return [];
  return raw
    .split(";")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const [token, actor, scopesStr] = entry.split(":");
      const scopes = (scopesStr || "")
        .split(",")
        .map((s) => s.trim())
        .filter((s): s is AiScope => s === "read" || s === "upload" || s === "write");
      return { token: token || "", actor: actor || "unknown-ai", scopes };
    })
    .filter((e) => e.token.length > 0);
}

export function verifyBearerToken(
  authHeader: string | null,
  requiredScope: AiScope,
  rawTokens = process.env.AI_SYNC_TOKENS || ""
): { authorized: boolean; actor: string; reason?: string } {
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return { authorized: false, actor: "anonymous", reason: "Missing Bearer token" };
  }
  const provided = authHeader.slice(7).trim();
  const entries = parseAiSyncTokens(rawTokens);

  for (const entry of entries) {
    const a = Buffer.from(provided);
    const b = Buffer.from(entry.token);
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      if (entry.scopes.includes(requiredScope)) {
        return { authorized: true, actor: entry.actor };
      }
      return {
        authorized: false,
        actor: entry.actor,
        reason: `Insufficient scope: requires '${requiredScope}'`,
      };
    }
  }
  return { authorized: false, actor: "invalid-token", reason: "Invalid Bearer token" };
}

export async function authorizeRequest(req: Request, requiredScope: AiScope) {
  if (await isAdminAuthenticated()) {
    return { authorized: true as const, actor: "admin" };
  }
  const authHeader = req.headers.get("authorization");
  const check = verifyBearerToken(authHeader, requiredScope);
  return check;
}

export async function recordAuditLog(
  actor: string,
  scope: AiScope,
  action: string,
  target: string,
  status: "allowed" | "denied"
) {
  try {
    await prisma.aiAuditLog.create({
      data: { actor, scope, action, target, status },
    });
  } catch (err) {
    console.error("Failed to write AiAuditLog:", err);
  }
}

export { COOKIE_NAME };
