import { useState } from "react";
import { ScanLine, CheckCircle2, XCircle } from "lucide-react";
import apiClient from "../api/client";
import Layout from "../components/Layout";
import type { Visitor } from "../types";

export default function CheckIn() {
  const [token, setToken] = useState("");
  const [result, setResult] = useState<Visitor | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleCheckIn(e: React.FormEvent) {
    e.preventDefault();
    if (!token.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await apiClient.post<Visitor>("/visitors/check-in", {
        qr_token: token.trim(),
      });
      setResult(res.data);
      setToken("");
    } catch (err: any) {
      setError(
        err.response?.data?.detail ?? "Could not check in this visitor."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Layout>
      <div className="p-8 max-w-lg mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-accent-soft rounded-full mb-4">
            <ScanLine className="text-accent" size={26} />
          </div>
          <h1 className="font-display font-semibold text-2xl mb-1">
            Visitor Check-in
          </h1>
          <p className="text-muted text-sm">
            Scan or enter the visitor's QR code to check them in
          </p>
        </div>

        <form onSubmit={handleCheckIn} className="space-y-3">
          <input
            autoFocus
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Scan QR or paste code here"
            className="w-full bg-panel border border-line rounded-lg px-4 py-3 text-sm outline-none focus:border-accent font-mono"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-accent hover:bg-accent/90 transition-colors text-white font-medium rounded-lg py-3 text-sm disabled:opacity-60"
          >
            {loading ? "Checking in..." : "Check In"}
          </button>
        </form>

        {result && (
          <div className="mt-6 bg-panel border border-line rounded-2xl p-5 flex items-start gap-3">
            <CheckCircle2 className="text-status-checkedin shrink-0" size={22} />
            <div>
              <p className="font-medium">{result.full_name} checked in</p>
              <p className="text-muted text-sm">
                {result.purpose ?? "No purpose specified"}
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-6 bg-panel border border-line rounded-2xl p-5 flex items-start gap-3">
            <XCircle className="text-status-cancelled shrink-0" size={22} />
            <p className="text-sm">{error}</p>
          </div>
        )}
      </div>
    </Layout>
  );
}