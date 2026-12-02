const BASE = "http://localhost:3001/api";

export async function apiFetch(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Request failed (${res.status})`);
  }
  return res.json();
}

export function useApi() {
  return {
    scanData: [],
  };
}

export async function startScan(url) {
  return apiFetch("/scan", { method: "POST", body: { url } });
}

export async function getScan(id) {
  return apiFetch(`/scan/${id}`);
}

export async function getScans() {
  return apiFetch("/scans");
}

export async function verifyFix(violationId) {
  return apiFetch(`/verify/${violationId}`, { method: "POST" });
}