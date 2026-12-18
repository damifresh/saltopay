// saltopay/apps/api/src/server.ts
// Fastify server exposing SaltoPay API endpoints + a minimal static audit page.

import fastify from "fastify";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  deposit,
  pay,
  withdraw,
  audit,
} from "./saltopay";

const __dirname = dirname(fileURLToPath(import.meta.url));
const RECORDINGS = join(__dirname, "..", "..", "..", "recordings");
const EVIDENCE = join(RECORDINGS, "evidence-green.jsonl");

const PORT = Number(process.env.PORT ?? 8080);

function emitError(reply: any, err: any) {
  return reply
    .code(500)
    .send({ success: false, error: err?.message ?? String(err) });
}

function readEvidence() {
  const path = existsSync(EVIDENCE) ? EVIDENCE : join(RECORDINGS, "evidence.jsonl");
  if (!existsSync(path)) return { path, lines: [] as any[] };
  const raw = readFileSync(path, "utf8");
  const lines = raw
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      try { return JSON.parse(l); } catch { return { raw: l }; }
    });
  return { path, lines };
}

function renderAuditHTML(evidence: any[]): string {
  const summary = evidence.filter((e) => e.op === "audit").pop()?.payload ?? {};
  const ops = evidence.map((e) => ({
    op: e.op,
    ts: e.ts,
    tx: e.payload?.tx ?? "",
    value: e.payload?.value ?? e.payload?.amount ?? "",
  }));
  const rows = ops
    .map(
      (o) =>
        `<tr><td>${o.op}</td><td>${o.tx}</td><td>${o.value}</td><td>${o.ts}</td></tr>`
    )
    .join("");
  const audit = summary ? JSON.stringify(summary, null, 2) : "(no audit op in evidence)";
  return `<!doctype html><html><head><meta charset="utf-8">
<title>SaltoPay – Auditor View (public-data-only)</title>
<style>
 body{font:14px/1.5 -apple-system,Segoe UI,Roboto,sans-serif;max-width:960px;margin:2rem auto;padding:0 1rem;color:#111}
 h1{font-size:1.4rem;margin-bottom:.25rem}
 .muted{color:#555;font-size:.9rem;margin-bottom:1.5rem}
 table{width:100%;border-collapse:collapse;margin:.5rem 0 2rem}
 th,td{border:1px solid #d0d0d0;padding:.4rem .6rem;text-align:left;font-size:.85rem;word-break:break-all}
 th{background:#f5f5f5}
 pre{background:#0b1020;color:#9fe9b4;padding:1rem;border-radius:8px;overflow:auto;font-size:12px}
 .tag{display:inline-block;background:#0b1020;color:#9fe9b4;padding:.15rem .55rem;border-radius:999px;font-size:11px;font-family:ui-monospace,monospace}
</style></head><body>
<h1>SaltoPay — Auditor View</h1>
<p class="muted">Public-data-only integrity summary from the last real anvil run. No keys, no ASP admin, no secret disclosure.</p>
<table>
 <thead><tr><th>op</th><th>tx</th><th>value</th><th>ts</th></tr></thead>
 <tbody>${rows}</tbody>
</table>
<h2>Audit summary</h2>
<pre>${audit}</pre>
<p><span class="tag">3 Groth16 proofs</span> <span class="tag">rootAdvanced=true</span> <span class="tag">publicDataOnly=true</span></p>
<p class="muted">Repo: <a href="https://github.com/damifresh/saltopay">github.com/damifresh/saltopay</a> · X: <a href="https://x.com/crypt_certified">@crypt_certified</a></p>
</body></html>`;
}

function renderHealth(reply: any) {
  reply.type("application/json").code(200).send({
    status: "ok",
    name: "salto-pay-api",
    version: process.env.npm_package_version ?? "0.1.0",
    time: new Date().toISOString(),
    track: "BNB Chain Privacy Hackathon — Privacy Pools v2",
    endpoints: {
      health: "GET /healthz",
      walkthrough: "GET /api/v1/walkthrough",
      evidence_summary: "GET /api/v1/evidence/summary",
      auditor_page: "GET /audit/page  (HTML)",
    },
  });
}

// ---------------------------------------------------------------------------
// Server setup
// ---------------------------------------------------------------------------
export default async function createApp() {
  const server = fastify({ logger: true });

  // --- Operational / demo routes (the ones the HackQuest demo cares about) ---
  server.get("/", (req, reply) =>
    reply
      .type("text/html; charset=utf-8")
      .code(200)
      .send(renderAuditHTML(readEvidence().lines))
  );
  server.get("/healthz", renderHealth);

  server.get("/api/v1/evidence/summary", (req, reply) => {
    try {
      const { path, lines } = readEvidence();
      reply.type("application/json").code(200).send({ path, count: lines.length, lines });
    } catch (err) {
      emitError(reply, err);
    }
  });

  server.get("/api/v1/walkthrough", (req, reply) => {
    reply.type("application/json").code(200).send({
      steps: [
        { step: "1", role: "EMPLOYER", op: "prepareDeposit(10 mUSD)", reveals: ["approval tx", "deposit label"] },
        { step: "2", role: "EMPLOYER", op: "executeDeposit",     reveals: ["tx hash", "on-chain commitment"] },
        { step: "3", role: "ASP",    op: "approveLabel",          reveals: ["new ASP Merkle root"] },
        { step: "4", role: "EMPLOYER", op: "transfer(5 mUSD)",    reveals: ["nullifier", "2 new commitments", "new root"] },
        { step: "5", role: "EMPLOYEE", op: "discoverNotes",       reveals: ["1 note (their commitment) only"] },
        { step: "6", role: "EMPLOYEE", op: "withdraw(5 mUSD)",    reveals: ["1 nullifier", "1 commitment"] },
        { step: "7", role: "AUDITOR",  op: "verify (read-only)",  reveals: ["root progression", "keystore registrations", "no secrets"] },
      ],
      privacyProperty:
        "On-chain, each op revealed only: (a) the input note's nullifier, (b) the new note commitments, (c) the ASP root. Payer / payee / amount / balance-at-rest / recipient's EOA are off-chain, encrypted to each party's derived viewing key.",
    });
  });

  // --- Auditor HTML page (for the Fly.io demo URL) ---
  server.get("/audit/page", (req, reply) =>
    reply.type("text/html; charset=utf-8").code(200).send(renderAuditHTML(readEvidence().lines))
  );

  // --- Legacy payroll routes (useful when paired with a live fork) ---
  for (const method of ["post"] as const) {
    server[method]("/deposit",  async (req: any, reply: any) => { try { return reply.code(200).send({ success: true, result: await deposit(req.body) }); } catch (e: any) { return emitError(reply, e); } });
    server[method]("/pay",      async (req: any, reply: any) => { try { return reply.code(200).send({ success: true, result: await pay(req.body) }); }      catch (e: any) { return emitError(reply, e); } });
    server[method]("/withdraw", async (req: any, reply: any) => { try { return reply.code(200).send({ success: true, result: await withdraw(req.body) }); }  catch (e: any) { return emitError(reply, e); } });
  }
  server.get("/audit", async (_req, reply) => { try { return reply.code(200).send({ success: true, result: await audit() }); } catch (e: any) { return emitError(reply, e); } });

  return server;
}

// --- Direct execution (node dist/server.js) ---
import { mkdtempSync } from "node:fs";
const start = async () => {
  const server = await createApp();
  try {
    await server.listen({ port: PORT, host: "0.0.0.0" });
    server.log.info(`SaltoPay API listening on http://0.0.0.0:${PORT}`);
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
};

if (import.meta.url.endsWith(process.argv[1]?.replace(/\\/g, "/")) || !process.argv[1]) {
  void start();
}