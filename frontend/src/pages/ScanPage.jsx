import { useState } from "react";
import { ArrowRight, Sparkles, CheckCircle, Link2, ShieldCheck, Info } from "lucide-react";
import { startScan } from "../hooks/useApi";

export function ScanPage() {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState("idle"); // idle | scanning | success | error
  const [scanId, setScanId] = useState(null);
  const [error, setError] = useState(null);

  const handleScan = async (e) => {
    e.preventDefault();
    setError(null);
    if (!url || !/^https?:\/\//i.test(url)) {
      setError("Please enter a valid website URL (http:// or https://)");
      return;
    }
    setStatus("scanning");
    try {
      const res = await startScan(url);
      setScanId(res.scanId);
      setStatus("success");
    } catch (err) {
      setStatus("error");
      setError(err.message);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <header className="mb-2">
        <h1 className="text-3xl font-bold text-purple-200 tracking-tight">Start Accessibility Scan</h1>
        <p className="text-gray-600">Enter any website URL to scan it for WCAG accessibility violations.</p>
      </header>

      <form onSubmit={handleScan} className="bg-white/80 rounded-3xl shadow-soft border border-white/20 p-8">
        <div className="flex flex-col gap-3">
          <div className="relative flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Link2 size={20} className="absolute left-3 top-3.5 text-purple-500" />
              <input
                type="text"
                className="w-full pl-10 pr-4 py-4 rounded-2xl border border-purple-200 focus:ring-4 focus:ring-purple-300 focus:border-purple-500 outline-none text-lg"
                placeholder="https://example.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                disabled={status === "scanning"}
              />
            </div>
            <button
              type="submit"
              disabled={status === "scanning"}
              className={`px-8 py-4 rounded-2xl font-bold text-lg text-white transition-all duration-200 shadow-lg scan-btn disabled:opacity-60 disabled:cursor-not-allowed`}
            >
              {status === "scanning" ? (
                <>
                  <ArrowRight className="w-6 h-6 animate-spin mr-2" /> Scanning…
                </>
              ) : (
                <>
                  <Sparkles size={20} className="mr-2" /> Start Scan →
                </>
              )}
            </button>
          </div>
          <p className="text-sm text-gray-500">We crawl the site and run axe-core WCAG checks, then suggest AI-powered fixes.</p>
        </div>
      </form>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
          <Info size={20} className="text-red-600 mt-0.5" />
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      {status === "success" && scanId && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-start gap-3">
          <CheckCircle size={20} className="text-green-600 mt-0.5" />
          <div>
            <p className="text-green-700 text-sm font-medium">Scan started successfully</p>
            <p className="text-xs text-green-600 mt-1">Scan ID: {scanId}</p>
          </div>
        </div>
      )}

      <div className="bg-white/80 rounded-3xl shadow-soft border border-white/20 p-8">
        <div className="flex items-center gap-4 mb-6">
          <ShieldCheck size={26} className="text-purple-500" />
          <div>
            <h2 className="text-xl font-bold text-purple-200">How it works</h2>
            <p className="text-gray-600">Crawl · Detect · Fix · Verify</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {[
            { label: "Detect", icon: <Info size={20} className="text-purple-500" />, desc: "axe-core WCAG scan" },
            { label: "Fix", icon: <Sparkles size={20} className="text-yellow-500" />, desc: "AI-generated fix" },
            { label: "Verify", icon: <CheckCircle size={20} className="text-green-500" />, desc: "Re-test the fix" },
            { label: "Report", icon: <ShieldCheck size={20} className="text-blue-500" />, desc: "Dashboard + sample page" },
          ].map((step, i) => (
            <div key={step.label} className="flex flex-col items-center gap-3">
              <div className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg border-2 border-white/40 ${
                i === 0 ? "bg-purple-100" : i === 1 ? "bg-yellow-100" : i === 2 ? "bg-green-100" : "bg-blue-100"
              }`}>
                {step.icon}
              </div>
              <div className="text-center">
                <div className="text-sm font-bold text-purple-200">{step.label}</div>
                <div className="text-xs text-gray-500 mt-0.5">{step.desc}</div>
              </div>
              {i < 3 && (
                <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-500">→</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}