// Sehrish Cinema Hub – Clerk diagnostic
// Run from the server folder:   node check-clerk.js
// It only READS information; it changes nothing.

import "dotenv/config";
import fs from "fs";
import dotenv from "dotenv";
import { createClerkClient } from "@clerk/express";

const ok = (m) => console.log("  ✅ " + m);
const bad = (m) => console.log("  ❌ " + m);
const warn = (m) => console.log("  ⚠️  " + m);
const mask = (v) =>
  v ? `${v.slice(0, 12)}…${v.slice(-4)} (${v.length} chars)` : "(empty)";

console.log("\n=== Sehrish Cinema Hub – Clerk check ===\n");

// ---------- 1. server/.env ----------
console.log("1) server/.env");
const pk = process.env.CLERK_PUBLISHABLE_KEY || "";
const sk = process.env.CLERK_SECRET_KEY || "";

/^pk_(test|live)_/.test(pk)
  ? ok("CLERK_PUBLISHABLE_KEY = " + mask(pk))
  : bad("CLERK_PUBLISHABLE_KEY is missing or wrong: " + mask(pk));
/^sk_(test|live)_/.test(sk)
  ? ok("CLERK_SECRET_KEY = " + mask(sk))
  : bad("CLERK_SECRET_KEY is missing or wrong: " + mask(sk));

try {
  const fileEnv = dotenv.parse(fs.readFileSync(".env"));
  for (const name of Object.keys(fileEnv)) {
    if (name.includes("CLERK") && !["CLERK_PUBLISHABLE_KEY", "CLERK_SECRET_KEY"].includes(name)) {
      warn(`${name} is in server/.env but this project never reads it – delete that line`);
    }
  }
  for (const name of ["CLERK_PUBLISHABLE_KEY", "CLERK_SECRET_KEY"]) {
    if (fileEnv[name] !== undefined && fileEnv[name] !== process.env[name]) {
      bad(`${name}: a Windows environment variable is overriding the value in .env`);
    }
  }
} catch {
  bad("Could not read .env – run this from the server folder");
}

let domain = "";
try {
  domain = Buffer.from(pk.split("_")[2] || "", "base64").toString().replace(/\$$/, "");
} catch {}
domain.includes(".")
  ? ok("Publishable key belongs to Clerk app: " + domain)
  : bad("Publishable key could not be decoded – copy it again");

// ---------- 2. client/.env ----------
console.log("\n2) client/.env");
try {
  const c = dotenv.parse(fs.readFileSync("../client/.env"));
  const cpk = c.VITE_CLERK_PUBLISHABLE_KEY || "";
  if (!cpk) bad("VITE_CLERK_PUBLISHABLE_KEY is missing in client/.env");
  else if (cpk === pk) ok("Same publishable key as server/.env");
  else bad("client/.env has a DIFFERENT publishable key: " + mask(cpk));
  if (Object.values(c).some((v) => v.startsWith("sk_")))
    bad("A secret key (sk_...) is in client/.env – remove it");
  for (const name of Object.keys(c))
    if (name.includes("CLERK") && name !== "VITE_CLERK_PUBLISHABLE_KEY")
      warn(`${name} is in client/.env but this project never reads it`);
} catch {
  bad("Could not read ../client/.env");
}

// ---------- 3. Clerk servers, clock, matching keys ----------
console.log("\n3) Clerk servers");
let res;
try {
  res = await fetch("https://api.clerk.com/v1/jwks", {
    headers: { Authorization: `Bearer ${sk}` },
  });
} catch (e) {
  bad("Cannot reach api.clerk.com: " + e.message);
  process.exit(1);
}

const dateHeader = res.headers.get("date");
if (dateHeader) {
  const skew = Math.round((Date.now() - new Date(dateHeader).getTime()) / 1000);
  Math.abs(skew) <= 5
    ? ok(`Computer clock is correct (off by ${skew}s)`)
    : bad(`Computer clock is off by ${skew} seconds – sync Windows time (Settings > Time & language > Sync now)`);
}

if (!res.ok) {
  bad(`Clerk REJECTED the secret key (HTTP ${res.status}) – copy CLERK_SECRET_KEY again`);
  process.exit(1);
}
ok("Secret key accepted by Clerk");

try {
  const apiKids = (await res.json()).keys.map((k) => k.kid);
  const fe = await (await fetch(`https://${domain}/.well-known/jwks.json`)).json();
  const feKids = fe.keys.map((k) => k.kid);
  apiKids.some((k) => feKids.includes(k))
    ? ok("Secret key and publishable key are from the SAME Clerk app")
    : bad("Secret key and publishable key are from DIFFERENT Clerk apps – copy both from one app");
} catch (e) {
  warn("Could not compare the two keys: " + e.message);
}

// ---------- 4. Users, admin role, sessions ----------
console.log("\n4) Users in this Clerk app");
try {
  const clerk = createClerkClient({ secretKey: sk, publishableKey: pk });
  const { data: users } = await clerk.users.getUserList({ limit: 10 });
  if (!users.length) bad("No users yet – sign up on http://localhost:5173 first");

  for (const u of users) {
    const email = u.emailAddresses[0]?.emailAddress || u.id;
    const role = u.privateMetadata?.role;
    role === "admin"
      ? ok(`${email}: Private metadata role = "admin"`)
      : bad(`${email}: Private metadata role = ${JSON.stringify(role)} (needs "admin")`);
    if (u.publicMetadata?.role || u.unsafeMetadata?.role)
      warn(`${email}: a role is also in Public/Unsafe metadata – the code only reads Private`);

    const { data: sessions } = await clerk.sessions.getSessionList({ userId: u.id, limit: 5 });
    const pending = sessions.filter((s) => s.status === "pending");
    if (pending.length)
      bad(`${email}: login session is PENDING – Clerk wants an extra step (e.g. choose an organization). See Clerk > Configure > Organizations`);
    else if (sessions.some((s) => s.status === "active"))
      ok(`${email}: has an active login session`);
  }
} catch (e) {
  bad("Could not read users: " + (e.errors?.[0]?.message || e.message));
}

console.log("\nDone. Copy everything above and send it.\n");
