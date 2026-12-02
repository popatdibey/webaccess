import { useState } from "react";
import { Layout } from "./components/Layout";
import { Dashboard } from "./pages/Dashboard";
import { ScanPage } from "./pages/ScanPage";
import { ScanDetail } from "./pages/ScanDetail";

export default function App() {
  const [page, setPage] = useState("dashboard");

  return (
    <Layout current={page} onNavigate={setPage}>
      {page === "dashboard" && <Dashboard />}
      {page === "scan" && <ScanPage />}
      {page.startsWith("scan-detail:") && <ScanDetail id={page.split(":")[1]} />}
    </Layout>
  );
}