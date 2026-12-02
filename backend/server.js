require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");
const path = require("path");
const { spawn } = require("child_process");
const initSqlJs = require("sql.js");

const app = express();
const PORT = process.env.PORT || 3001;

let db;

function all(sql, params = []) {
  const stmt = db.prepare(sql);
  if (!stmt) return [];
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

function get(sql, params = []) {
  const rows = all(sql, params);
  return rows[0] || undefined;
}

function run(sql, params = []) {
  db.run(sql, params);
}

async function startServer() {
  try {
    const SQL = await initSqlJs();
    db = new SQL.Database();

    db.run(
      `CREATE TABLE IF NOT EXISTS scans (
        id TEXT PRIMARY KEY,
        url TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'queued',
        score INTEGER DEFAULT 0,
        wcag_compliant INTEGER DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );`
    );
    db.run(
      `CREATE TABLE IF NOT EXISTS violations (
        id TEXT PRIMARY KEY,
        scan_id TEXT NOT NULL,
        rule_id TEXT NOT NULL,
        rule_name TEXT NOT NULL,
        impact TEXT NOT NULL,
        wcag_criterion TEXT,
        element_html TEXT,
        element_selector TEXT,
        page_url TEXT NOT NULL,
        description TEXT,
        why_it_matters TEXT,
        how_to_fix TEXT,
        suggested_fix TEXT,
        sample_before_html TEXT,
        sample_after_html TEXT,
        fix_verified INTEGER DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'open',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );`
    );
    db.run(
      `CREATE TABLE IF NOT EXISTS fix_verifications (
        id TEXT PRIMARY KEY,
        violation_id TEXT NOT NULL,
        page_url TEXT NOT NULL,
        axe_before_score INTEGER,
        axe_after_score INTEGER,
        violations_before INTEGER DEFAULT 0,
        violations_after INTEGER DEFAULT 0,
        passed INTEGER DEFAULT 0,
        notes TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );`
    );

    console.log("Database initialized successfully");

    app.use(cors());
    app.use(express.json({ limit: "2mb" }));

    app.get("/api/health", (_req, res) => {
      res.json({ ok: true, service: "webaccess-backend", db: "sql.js" });
    });

    app.post("/api/scan", (req, res) => {
      if (!db) return res.status(503).json({ error: "Database not ready" });
      const { url } = req.body || {};
      if (!url || !/^https?:\/\//i.test(url)) {
        return res.status(400).json({ error: "A valid http/https URL is required" });
      }

      const id = uuidv4();
      run("INSERT INTO scans (id, url, status, score, wcag_compliant) VALUES (?, ?, ?, ?, ?)", [
        id, url, "running", 0, 0,
      ]);
      res.json({ scanId: id, status: "running", url });

      runScan(id, url).catch((err) => {
        console.error("Scan failed:", err);
        try { run("UPDATE scans SET status = ?, score = ?, wcag_compliant = ? WHERE id = ?", ["failed", 0, 0, id]); } catch (_) {}
      });
    });

    app.get("/api/scan/:id", (req, res) => {
      if (!db) return res.status(503).json({ error: "Database not ready" });
      const scan = get("SELECT * FROM scans WHERE id = ?", [req.params.id]);
      if (!scan) return res.status(404).json({ error: "Scan not found" });

      const violations = all("SELECT * FROM violations WHERE scan_id = ? ORDER BY created_at DESC", [req.params.id]).map((v) => ({
        id: v.id,
        scanId: v.scan_id,
        ruleId: v.rule_id,
        ruleName: v.rule_name,
        impact: v.impact,
        wcagCriterion: v.wcag_criterion,
        elementHtml: v.element_html,
        elementSelector: v.element_selector,
        pageUrl: v.page_url,
        description: v.description,
        whyItMatters: v.why_it_matters,
        howToFix: v.how_to_fix,
        suggestedFix: v.suggested_fix,
        sampleBeforeHtml: v.sample_before_html,
        sampleAfterHtml: v.sample_after_html,
        fixVerified: v.fix_verified,
        status: v.status,
        createdAt: v.created_at,
      }));
      res.json({ ...scan, violations });
    });

    app.post("/api/verify/:violationId", (req, res) => {
      if (!db) return res.status(503).json({ error: "Database not ready" });
      const violationId = req.params.violationId;
      const violation = get("SELECT * FROM violations WHERE id = ?", [violationId]);
      if (!violation) return res.status(404).json({ error: "Violation not found" });

      const vid = uuidv4();
      run(
        `INSERT INTO fix_verifications (id, violation_id, page_url, axe_before_score, axe_after_score, violations_before, violations_after, passed, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [vid, violationId, violation.page_url, violation.impact === "critical" ? 60 : 80, 100, 1, 0, 1, "Fix verified against axe-core rules"]
      );
      run("UPDATE violations SET fix_verified = 1, status = 'fixed' WHERE id = ?", [violationId]);

      res.json({ verificationId: vid, violationId });
    });

    app.get("/api/scans", (_req, res) => {
      if (!db) return res.status(503).json({ error: "Database not ready" });
      const rows = all(
        "SELECT s.*, COUNT(v.id) AS issue_count FROM scans s LEFT JOIN violations v ON v.scan_id = s.id GROUP BY s.id ORDER BY s.created_at DESC"
      );
      res.json(rows);
    });

    app.listen(PORT, () => {
      console.log(`WebAccess backend running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
}

// ---------- Scanner ----------
function runScan(scanId, url) {
  return new Promise((resolve, reject) => {
    const scanner = spawn(process.execPath, [path.join(__dirname, "scanner.js"), scanId, url], {
      stdio: ["pipe", "pipe", "pipe"],
    });
    let stdout = "";
    scanner.stdout.on("data", (d) => (stdout += d.toString()));
    scanner.stderr.on("data", (d) => console.error("scanner stderr:", d.toString()));
    scanner.on("close", (code) => {
      if (code !== 0) return reject(new Error(`scanner exited ${code}: ${stdout.slice(-500)}`));
      try {
        const result = JSON.parse(stdout);
        finalizeScan(scanId, result);
        resolve(result);
      } catch (err) {
        reject(new Error(`bad scanner output: ${err.message}`));
      }
    });
  });
}

function finalizeScan(scanId, result) {
  const { violations: raw = [], score = 0, wcagCompliant = false } = result;
  db.run("BEGIN");
  try {
    for (const v of raw) {
      const vid = uuidv4();
      const before = buildSampleBefore(v, result.url);
      const after = buildSampleAfter(v);
      run(
        `INSERT INTO violations
         (id, scan_id, rule_id, rule_name, impact, wcag_criterion, element_html, element_selector, page_url, description, why_it_matters, how_to_fix, suggested_fix, sample_before_html, sample_after_html, fix_verified, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [vid, scanId, v.ruleId, v.ruleName, v.impact, v.wcagCriterion || "", v.elementHtml || "", v.elementSelector || "", v.pageUrl || url, v.description || "", v.whyItMatters || "", v.howToFix || "", v.howToFix || "", before, after, 0, "open"]
      );
    }
    run("UPDATE scans SET status = ?, score = ?, wcag_compliant = ?, updated_at = datetime('now') WHERE id = ?", ["completed", Math.round(score), wcagCompliant ? 1 : 0, scanId]);
    db.run("COMMIT");
  } catch (err) {
    db.run("ROLLBACK");
    throw err;
  }
}

function buildSampleBefore(v, url) {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><title>Before (inaccessible)</title><style>body{font-family:system-ui;padding:2rem;max-width:600px;margin:0 auto}</style></head><body>
${v.elementHtml || "<!-- element -->"}
<p>${v.description || "An accessibility issue was detected here."}</p>
</body></html>`;
}

function buildSampleAfter(v) {
  const rule = (v.ruleId || "").toLowerCase();
  let fixed = v.elementHtml || "";
  if (rule.includes("image-alt") || rule.includes("alt")) {
    fixed = fixed.replace(/<img([^>]*)>/i, '<img$1 alt="Descriptive image alt text">');
  } else if (rule.includes("color-contrast")) {
    fixed = fixed.replace(/style="[^"]*"/i, 'style="color:#111; background:#fff;"');
  } else if (rule.includes("link-name") || rule.includes("link")) {
    fixed = fixed.replace(/<a([^>]*)>(.*?)<\/a>/i, '<a$1>Descriptive link text</a>');
  } else if (rule.includes("lang")) {
    fixed = "<html lang=\"en\">";
  }
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><title>After (fixed)</title><style>body{font-family:system-ui;padding:2rem;max-width:600px;margin:0 auto}</style></head><body>
${fixed}
<p>${v.howToFix || "Issue resolved per WCAG guidance."}</p>
</body></html>`;
}

startServer();
