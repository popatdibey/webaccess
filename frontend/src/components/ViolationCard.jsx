import { CheckCircle, ShieldCheck, Link2, Eye, Copy } from "lucide-react";

export function ViolationCard({ violation, onVerify, verifyStatus }) {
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

export default ViolationCard;