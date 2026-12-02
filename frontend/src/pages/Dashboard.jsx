import { useState, useEffect } from "react";
import { Card, Button, Ring, Circle } from "lucide-react";
import { useApi } from "../hooks/useApi";

export function Dashboard() {
  const { scanData } = useApi();
  const [recentScan, setRecentScan] = useState(null);

  useEffect(() => {
    if (scanData) {
      setRecentScan(scanData[0]);
    }
  }, [scanData]);

  return (
    <div className="flex flex-col min-h-screen">
      <DashboardHeader />
      <div className="flex-1 py-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white/80 rounded-xl shadow-soft p-8">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-purple-200 tracking-tight">Make Your Website Accessible for All</h2>
              <p className="text-gray-600 text-lg mt-2">Detect WCAG violations, get smart fixes, and verify them — automatically!</p>
            </div>
            <div className="flex flex-col items-center gap-4 mb-8">
              <div className="relative">
                <div className="w-32 h-32 rounded-full bg-green-500 flex items-center justify-center">
                  <Circle size="20" className="text-white" />
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Circle size="16" className="text-white" />
                </div>
              </div>
              <div className="text-4xl font-bold text-purple-200">
                <Circle size="24" className="text-white" />
              </div>
              <div className="text-2xl text-purple-200 mt-2">92%</div>
              <div className="text-sm text-purple-200 mt-1">↑ +12%</div>
              <div className="flex items-center justify-center mt-4">
                <Circle size="20" className="text-white" />
                <span className="ml-2 text-lg">WCAG AA Compliant</span>
              </div>
            </div>
          </div>

          <div className="bg-white/80 rounded-xl shadow-soft p-8">
            <h3 className="text-xl font-semibold text-purple-200 mb-4">Scan Results</h3>
            <div className="relative">
              <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-yellow-500 to-red-500 flex items-center justify-center">
                <Circle size="20" className="text-white" />
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Circle size="16" className="text-white" />
              </div>
            </div>
            <div className="text-3xl font-bold text-purple-200">8</div>
            <div className="text-lg text-gray-600">Total Issues</div>
            <div className="mt-4">
              <div className="flex flex-col items-start gap-2">
                <div className="flex items-center gap-1">
                  <Circle size="12" className="text-red-600" />
                  <span className="text-sm font-medium text-red-600">Critical 2</span>
                </div>
                <div className="flex items-center gap-1">
                  <Circle size="12" className="text-yellow-600" />
                  <span className="text-sm font-medium text-yellow-600">Needs Review 3</span>
                </div>
                <div className="flex items-center gap-1">
                  <Circle size="12" className="text-green-600" />
                  <span className="text-sm font-medium text-green-600">Fixed 3</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DashboardHeader() {
  return (
    <header className="sticky top-0 z-20 bg-[#1e1b4b]/80 backdrop-blur border-b border-white/10">
      <div className="flex items-center justify-between px-6 py-4 md:px-8">
        <div className="flex items-center gap-4 text-white">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/10 text-sm">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span>Online</span>
          </div>
          <div className="h-8 w-8 rounded-full bg-[#8b5cf6] flex items-center justify-center text-xs font-bold shadow-[0_0_12px_rgba(139,92,246,0.6)]">
            KD
          </div>
          <div className="hidden md:block text-sm font-medium">Kavitha</div>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="opacity-70 ml-1"
          >
            <path d="m16 9 2 2 4-4" /><circle cx="5" cy="19" r="1" />
          </svg>
        </div>
      </div>
    </header>
  );
}