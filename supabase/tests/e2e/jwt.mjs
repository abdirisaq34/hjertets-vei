import crypto from 'crypto';
const b = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
export const SECRET = "lokal-testhemmelighet-kun-for-e2e-0123456789abcdef";
export function sign(claims) {
  const h = b({ alg: "HS256", typ: "JWT" }), p = b(claims);
  return `${h}.${p}.${crypto.createHmac('sha256', SECRET).update(`${h}.${p}`).digest('base64url')}`;
}
export function decode(t) { try { return JSON.parse(Buffer.from(t.split('.')[1], 'base64url').toString()); } catch { return null; } }
