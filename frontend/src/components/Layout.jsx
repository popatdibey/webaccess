import { useState } from "react";
import { Home, History, User, Settings, Info, Scan, ShieldCheck, MoreHorizontal } from "lucide-react";

const NAV = [
  { key: "dashboard", label: "Dashboard", icon: Home },
  { key: "scan", label: "Scan History", icon: History },
  { key: "review", label: "Review Queue", icon: User },
  { key: "settings", label: "Settings", icon: Settings },
  { key: "about", label: "About", icon: Info },
];

export function Layout({ current, children, onNavigate }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transition-transform duration-300 ${mobileOpen ? "translate-x-0" : "-translate-x-full"} md:relative md:translate-x-0 md:static`}
      >
        <div className="h-full flex flex-col bg-[#1e1b4b] text-white shadow-2xl border-r border-white/10">
          <div className="p-8 flex items-center gap-2">
            <div className="p-2 bg-[#8b5cf6] rounded-lg shadow-[0_0_15px_rgba(139,92,246,0.6)]">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2c-4 0-7.5 1-8 5.5 0 4 3 10 10 11 2.5-.5 4-2 4-4.5s-1-4.5-3-5c-1-0.5-2-1-2-1.5s0.5-2 1.5-2.5c1-0.5 2-1 2-1.5z"/></svg>
            </div>
            <div>
              <div className="text-xl font-bold tracking-tight">WebAccess</div>
              <div className="text-xs opacity-75 mt-0.5">Check · Fix · Verify</div>
            </div>
          </div>

          <nav className="flex-1 px-4 py-2 space-y-1">
            {NAV.map((item) => {
              const Icon = item.icon;
              const active = current === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => {
                    setMobileOpen(false);
                    onNavigate(item.key);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 ${
                    active
                      ? "bg-[#8b5cf6] shadow-[0_0_15px_rgba(139,92,246,0.5)]"
                      : "text-purple-200 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon size={20} />
                  <span className="font-medium">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-auto p-6 border-t border-white/10">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
              <div className="p-1.5 bg-[#8b5cf6]/20 rounded-lg">
                <ShieldCheck size={18} />
              </div>
              <div className="text-sm font-semibold">WCAG AA Compliant</div>
            </div>
            <div className="mt-4 p-3 rounded-xl bg-[#7c3aed]/10 text-sm text-purple-200/90 leading-relaxed">
              "A more accessible web for everyone"
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Main content */}
      <div className={`flex-1 md:ml-64 ${mobileOpen ? "filter blur-sm opacity-50 pointer-events-none" : ""} relative`}>
        <header className="sticky top-0 z-20 bg-[#1e1b4b]/80 backdrop-blur border-b border-white/10">
          <div className="flex items-center justify-between px-6 py-4 md:px-8">
            <button
              className="md:hidden p-2 text-white/80 hover:text-white"
              onClick={() => setMobileOpen((o) => !o)}
            >
              <MoreHorizontal size={24} />
            </button>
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

        <main className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full">{children}</main>
      </div>
    </div>
  );
}