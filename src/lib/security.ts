import crypto from "node:crypto";
export function createManagementToken() { return crypto.randomBytes(32).toString("base64url"); }
export function hashToken(token: string) { const secret=process.env.MANAGEMENT_TOKEN_SECRET;
  if(!secret || secret.length < 32) throw new Error("MANAGEMENT_TOKEN_SECRET must be at least 32 characters");
  return crypto.createHmac("sha256",secret).update(token).digest("hex"); }
export function tokenMatches(token: string, hash: string) {
  const a=Buffer.from(hashToken(token)); const b=Buffer.from(hash);
  return a.length===b.length && crypto.timingSafeEqual(a,b);
}
export function safeDestination(input: string) {
  try { const u=new URL(input); return ["http:","https:"].includes(u.protocol) ? u.toString() : null; } catch { return null; }
}
