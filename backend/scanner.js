/**
 * Standalone accessibility scanner.
 * Usage: node scanner.js <scanId> <url>
 * Outputs a JSON object to stdout: { score, wcagCompliant, violations: [...] }
 */

const { chromium } = require("playwright");
const scanId = process.argv[2];
const url = process.argv[3];

async function main() {
  const browser = await chromium.launch({ headless: true });

  // bypassCSP allows injecting axe-core even on sites with restrictive Content-Security-Policy
  const page = await browser.newPage({ bypassCSP: true });

  await page.goto(url, { waitUntil: "networkidle", timeout: 60000 });

  const axeSource = require("axe-core").source;
  await page.addScriptTag({ content: axeSource });

  const results = await page.evaluate(async () => {
    return await new Promise((resolve) => {
      axe.run(
        document,
        { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } },
        (err, res) => {
          if (err) resolve({ error: err.message });
          else resolve(res);
        }
      );
    });
  });

  await browser.close();

  if (results.error) {
    process.stdout.write(JSON.stringify({ error: results.error }));
    process.exit(1);
  }

  const violations = (results.violations || []).map((v) => ({
    ruleId: v.id,
    ruleName: v.id.replace(/[_-]/g, " ").replace(/\b\w/g, (m) => m.toUpperCase()),
    impact: v.impact,
    wcagCriterion: (v.tags || []).find((t) => /^wcag\d/.test(t)) || "generic",
    elementHtml: (v.nodes || []).map((n) => n.html).join("\n") || "",
    elementSelector: ((v.nodes || [])[0] || {}).target || "",
    pageUrl: url,
    description: v.help || "",
    whyItMatters: v.help || "",
    howToFix: v.help || "",
    sampleBeforeHtml: `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Before (inaccessible)</title></head><body>
${((v.nodes || [])[0] || {}).html || "<!-- element -->"}
<p>${v.help || "An accessibility issue was detected here."}</p>
</body></html>`,
    sampleAfterHtml: `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>After (fixed)</title></head><body>
${buildFixedHtml(((v.nodes || [])[0] || {}).html || "", v.id)}
<p>${v.help || "Issue resolved per WCAG guidance."}</p>
</body></html>`,
  }));

  const impactWeights = { critical: 25, serious: 15, moderate: 8, minor: 3 };
  let score = 100;
  for (const v of violations) score -= impactWeights[v.impact] || 5;
  score = Math.max(0, Math.round(score));

  const output = {
    scanId,
    url,
    score,
    wcagCompliant: score >= 90,
    violations,
    scannedAt: new Date().toISOString(),
  };

  process.stdout.write(JSON.stringify(output));
}

function buildFixedHtml(html, ruleId) {
  const rule = ruleId.toLowerCase();
  if (rule.includes("image-alt") || rule.includes("alt")) {
    return html.replace(/<img([^>]*)>/i, '<img$1 alt="Descriptive image alt text">');
  }
  if (rule.includes("color-contrast")) {
    return html.replace(/style="[^"]*"/i, 'style="color:#111; background:#fff;"');
  }
  if (rule.includes("link-name") || rule.includes("link")) {
    return html.replace(/<a([^>]*)>(.*?)<\/a>/i, '<a$1>Descriptive link text</a>');
  }
  if (rule.includes("lang")) {
    return "<html lang=\"en\">";
  }
  return html || "<!-- element fixed per WCAG guidance -->";
}

main().catch((err) => {
  console.error("scanner fatal:", err.message);
  process.stdout.write(JSON.stringify({ error: err.message }));
  process.exit(1);
});
