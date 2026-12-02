import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useApi } from "../hooks/useApi";
import { ShieldCheck, CheckCircle, Loader2, RotateCcw, Code2, Bug, Eye, Copy, ArrowRight } from "lucide-react";

export function ScanDetail({ id }) {
  const params = useParams();
  const actualId = id || params.id;
  const [scan, setScan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [verifyStatus, setVerifyStatus] = useState({}); // violationId -> 'idle'|'done'|'error'

  useEffect(() => {
    loadScan();
  }, [actualId]);

  async function loadScan() {
    setLoading(true);
    try {
      const data = await getScan(actualId);
      setScan(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(vid) {
    setVerifyStatus((prev) => ({ ...prev, [vid]: "loading" }));
    try {
      await verifyFix(vid);
      setVerifyStatus((prev) => ({ ...prev, [vid]: "done" }));
      await loadScan();
    } catch (err) {
      setVerifyStatus((prev) => ({ ...prev, [vid]: "error" }));
      alert("Verification failed: " + err.message);
    }
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-10 h-10 animate-spin text-purple-500" />
          <p className="text-gray-600">Loading scan results…</p>
        </div>
      </div>
    );
  }

  if (!scan) {
    return <div className="text-center p-10 text-gray-600">Scan not found.</div>;
  }

  const violations = scan.violations || [];
  const impactCounts = {
    critical: violations.filter((v) => v.impact === "critical").length,
    serious: violations.filter((v) => v.impact === "serious").length,
    moderate: violations.filter((v) => v.impact === "moderate").length,
    minor: violations.filter((v) => v.impact === "minor").length,
  };

  return (
    <div className="max-w-7xl mx-auto py-6 space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-purple-500 font-semibold mb-2">
            <ShieldCheck size={14} /> Scan #{actualId.slice(0, 8)}
          </div>
          <h1 className="text-3xl font-bold text-purple-200">Accessibility Report</h1>
          <p className="text-gray-600">{scan.url}</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={loadScan}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-purple-200 bg-white/80 text-purple-700 font-medium hover:bg-purple-50 transition"
          >
            <RotateCcw size={16} /> Refresh
          </button>
          <a
            href={scan.url}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-purple-200 text-purple-800 font-medium hover:bg-purple-300 transition"
          >
            Open scanned site
          </a>
        </div>
      </header>

      {/* Score card */}
      <div className="bg-white/80 rounded-3xl shadow-soft border border-white/20 p-8">
        <div className="flex flex-col md:flex-row items-start justify-between gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-4">
              <div className="w-32 h-32 rounded-full bg-green-500 flex items-center justify-center relative">
                <div className="absolute inset-0 rounded-full border-4 border-green-200" />
                <div className="absolute inset-[4px] rounded-full bg-[#1e1b4b] flex items-center justify-center text-white">
                  {scan.score}%
                </div>
              </div>
              <div className="flex-1">
                <h2 className="text-4xl font-bold text-purple-200">{scan.score}</h2>
                <p className="text-gray-600">Accessibility Score</p>
                <div className="mt-2 flex items-center gap-2">
                  <CheckCircle size={16} className={scan.wcag_compliant ? "text-green-500" : "text-gray-300"} />
                  <span className={scan.wcag_compliant ? "text-green-600 font-semibold" : "text-gray-600"}>
                    {scan.wcag_compliant ? "WCAG AA Compliant" : "Not yet compliant"}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div className="hidden md:block grid grid-cols-3 gap-4 text-right border-l border-gray-200 pl-8">
            <div>
              <div className="text-red-600 font-bold text-xl">{impactCounts.critical}</div>
              <div className="text-xs text-gray-500">Critical</div>
            </div>
            <div>
              <div className="text-yellow-600 font-bold text-xl">{impactCounts.serious + impactCounts.moderate}</div>
              <div className="text-xs text-gray-500">Needs Review</div>
            </div>
            <div>
              <div className="text-green-600 font-bold text-xl">{scan.wcag_compliant ? "Verified" : impactsFixed(violations)}</div>
              <div className="text-xs text-gray-500">Fixed</div>
            </div>
          </div>
        </div>
      </div>

      {/* Violations list */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {violations.map((v) => (
          <ViolationCard key={v.id} violation={v} onVerify={handleVerify} verifyStatus={verifyStatus[v.id] || "idle"} />
        ))}
        {violations.length === 0 && (
          <div className="col-span-2 bg-white/80 rounded-3xl shadow-soft border border-white/20 p-12 text-center">
            <CheckCircle size={48} className="text-green-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-purple-200">No violations found!</h3>
            <p className="text-gray-600">This page is fully accessible.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function impactsFixed(violations) {
  return violations.filter((v) => v.fix_verified).length;
}

function ViolationCard({ violation, onVerify, verifyStatus }) {
  const impactColor = {
    critical: "red",
    serious: "orange",
    moderate: "amber",
    minor: "green",
  }[violation.impact] || "gray";

  return (
    <div className="bg-white/80 rounded-3xl shadow-soft border border-white/20 p-6 flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <Bug size={20} className={`text-${impactColor}-600`} />
          <span className={`font-bold text-${impactColor}-700 capitalize text-sm`}>{violation.impact}</span>
        </div>
        {verifyStatus === "done" && (
          <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">Verified ✓</span>
        )}
      </div>

      <h3 className="text-lg font-bold text-purple-200">{violation.rule_name}</h3>
      <p className="text-gray-700 text-sm mb-2">{violation.description}</p>

      <div className="flex gap-2 mb-3">
        <span className="text-xs font-medium text-purple-600 bg-purple-100 px-2 py-1 rounded">WCAG: {violation.wcag_criterion}</span>
        <span className="text-xs font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded">{violation.rule_id}</span>
      </div>

      {/* Sample pages */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-3 border border-gray-200 rounded-xl bg-gray-50">
          <div className="flex items-center gap-2 mb-2 text-xs font-bold text-gray-500 uppercase">
            <Code2 size={12} /> Before (inaccessible)
          </div>
          <div className="text-[10px] font-mono text-gray-500 break-all">{violation.sample_before_html || violation.element_html || ""}</div>
        </div>
        <div className="p-3 border border-green-200 rounded-xl bg-green-50">
          <div className="flex items-center gap-2 mb-2 text-xs font-bold text-green-600 uppercase">
            <CheckCircle size={12} /> After (fixed)
          </div>
          <div className="text-[10px] font-mono text-gray-600 break-all">{violation.sample_after_html || ""}</div>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-4 border-t border-gray-100">
        <button
          onClick={() => onVerify(violation.id)}
          disabled={verifyStatus === "loading"}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm transition-all ${
            verifyStatus === "loading"
              ? "bg-gray-200 text-gray-500 cursor-not-allowed"
              : "bg-purple-200 text-purple-800 hover:bg-purple-300"
          }`}
        >
          {verifyStatus === "loading" ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <ArrowRight size={16} />
          )}
          Verify Fix
        </button>
        <button
          onClick={() => copyText(violation.suggested_fix || violation.description || "")}
          className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 font-medium hover:bg-gray-200 transition"
        >
          <Copy size={16} /> Copy fix
        </button>
      </div>
    </div>
  );
}

function copyText(text) {
  navigator.clipboard.writeText(text || "");
}

export default ScanDetail;