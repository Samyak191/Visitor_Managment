import { QrCode } from "lucide-react";
import type { QRCodeResponse } from "../types";
import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import apiClient from "../api/client";
import Layout from "../components/Layout";
import { StatusPill } from "./Dashboard";
import type { Visitor, Employee, VisitorCreatePayload } from "../types";


const VISITOR_TYPES = [
  "guest",
  "vendor",
  "contractor",
  "candidate",
  "delivery",
  "maintenance",
  "consultant",
  "vip",
  "government_official",
];

export default function Visitors() {
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [qrData, setQrData] = useState<QRCodeResponse | null>(null);

  function loadData() {
    setLoading(true);
    Promise.all([
      apiClient.get<Visitor[]>("/visitors/"),
      apiClient.get<Employee[]>("/employees/"),
    ])
      .then(([visitorsRes, employeesRes]) => {
        setVisitors(visitorsRes.data);
        setEmployees(employeesRes.data);
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadData();
  }, []);

  function employeeName(id: string) {
    return employees.find((e) => e.id === id)?.full_name ?? "—";
  }
  function formatTime(timestamp: string | null) {
  if (!timestamp) return "—";
  return new Date(timestamp).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

  async function viewQR(visitorId: string) {
  const res = await apiClient.get<QRCodeResponse>(`/visitors/${visitorId}/qr`);
  setQrData(res.data);
}

  return (
    <Layout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display font-semibold text-2xl mb-1">
              Visitors
            </h1>
            <p className="text-muted text-sm">
              Register and track visitor activity
            </p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-accent hover:bg-accent/90 transition-colors text-white font-medium rounded-lg px-4 py-2.5 text-sm"
          >
            <Plus size={18} />
            Register Visitor
          </button>
        </div>

        <div className="bg-panel border border-line rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-muted text-xs uppercase tracking-wide">
                <th className="text-left px-6 py-3 font-medium">Visitor</th>
                <th className="text-left px-6 py-3 font-medium">Type</th>
                <th className="text-left px-6 py-3 font-medium">Host</th>
                <th className="text-left px-6 py-3 font-medium">Purpose</th>
                <th className="text-left px-6 py-3 font-medium">Status</th>
                <th className="text-left px-6 py-3 font-medium">Check-in</th>
                <th className="text-left px-6 py-3 font-medium">Check-out</th>
                <th className="text-left px-6 py-3 font-medium">QR Code</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-muted">
                    Loading...
                  </td>
                </tr>
              ) : visitors.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-muted">
                    No visitors registered yet.
                  </td>
                </tr>
              ) : (
                visitors.map((v) => (
                  <tr
                    key={v.id}
                    className="border-b border-line last:border-0 hover:bg-panel-raised transition-colors"
                  >
                    <td className="px-6 py-4">
                      <p className="font-medium">{v.full_name}</p>
                      <p className="text-muted text-xs">
                        {v.company_name ?? v.mobile}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-muted capitalize">
                      {v.visitor_type}
                    </td>
                    <td className="px-6 py-4">
                      {employeeName(v.host_employee_id)}
                    </td>
                    <td className="px-6 py-4 text-muted">
                      {v.purpose ?? "—"}
                    </td>
                    <td className="px-6 py-4">
                      <StatusPill status={v.status} />
                    </td>
                    <td className="px-6 py-4 text-muted text-xs">
                    {formatTime(v.checked_in_at)}
                    </td>
                    <td className="px-6 py-4 text-muted text-xs">
                    {formatTime(v.checked_out_at)}
                    </td>
                    <td className="px-6 py-4">
                    <button
                    onClick={() => viewQR(v.id)}
                    className="flex items-center gap-1.5 text-accent hover:underline text-xs font-medium"
  >
                    <QrCode size={14} />
                    View
                    </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <RegisterVisitorModal
          employees={employees}
          onClose={() => setShowForm(false)}
          onSuccess={() => {
            setShowForm(false);
            loadData();
          }}
        />
      )}
      {qrData && (
  <div
    className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50"
    onClick={() => setQrData(null)}
  >
    <div
      className="bg-panel border border-line rounded-2xl p-6 text-center"
      onClick={(e) => e.stopPropagation()}
    >
      <img
        src={`data:image/png;base64,${qrData.qr_image_base64}`}
        alt="Visitor QR Code"
        className="mx-auto rounded-lg"
      />
      <p className="text-muted text-xs mt-3 font-mono">{qrData.qr_token}</p>
    </div>
  </div>
)}
    </Layout>
  );
}

function RegisterVisitorModal({
  employees,
  onClose,
  onSuccess,
}: {
  employees: Employee[];
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [form, setForm] = useState<VisitorCreatePayload>({
    host_employee_id: "",
    visitor_type: "guest",
    full_name: "",
    mobile: "",
    consent_given: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.consent_given) {
      setError("Visitor consent is required to proceed.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await apiClient.post("/visitors/", form);
      onSuccess();
    } catch {
      setError("Could not register visitor. Check the details and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
      <div className="bg-panel border border-line rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-line">
          <h2 className="font-display font-semibold">Register Visitor</h2>
          <button onClick={onClose} className="text-muted hover:text-text">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="text-sm text-muted mb-1.5 block">
              Full Name
            </label>
            <input
              required
              value={form.full_name}
              onChange={(e) =>
                setForm({ ...form, full_name: e.target.value })
              }
              className="w-full bg-panel-raised border border-line rounded-lg px-3 py-2.5 text-sm outline-none focus:border-accent"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-muted mb-1.5 block">
                Mobile
              </label>
              <input
                required
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                className="w-full bg-panel-raised border border-line rounded-lg px-3 py-2.5 text-sm outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="text-sm text-muted mb-1.5 block">
                Visitor Type
              </label>
              <select
                value={form.visitor_type}
                onChange={(e) =>
                  setForm({ ...form, visitor_type: e.target.value })
                }
                className="w-full bg-panel-raised border border-line rounded-lg px-3 py-2.5 text-sm outline-none focus:border-accent capitalize"
              >
                {VISITOR_TYPES.map((t) => (
                  <option key={t} value={t} className="capitalize">
                    {t.replace("_", " ")}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-sm text-muted mb-1.5 block">
              Company Name
            </label>
            <input
              value={form.company_name ?? ""}
              onChange={(e) =>
                setForm({ ...form, company_name: e.target.value })
              }
              className="w-full bg-panel-raised border border-line rounded-lg px-3 py-2.5 text-sm outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="text-sm text-muted mb-1.5 block">
              Host (Employee)
            </label>
            <select
              required
              value={form.host_employee_id}
              onChange={(e) =>
                setForm({ ...form, host_employee_id: e.target.value })
              }
              className="w-full bg-panel-raised border border-line rounded-lg px-3 py-2.5 text-sm outline-none focus:border-accent"
            >
              <option value="">Select host</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.full_name} — {emp.department ?? "N/A"}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm text-muted mb-1.5 block">
              Purpose of Visit
            </label>
            <input
              value={form.purpose ?? ""}
              onChange={(e) => setForm({ ...form, purpose: e.target.value })}
              className="w-full bg-panel-raised border border-line rounded-lg px-3 py-2.5 text-sm outline-none focus:border-accent"
            />
          </div>

          <label className="flex items-start gap-2.5 text-sm text-muted">
            <input
              type="checkbox"
              checked={form.consent_given}
              onChange={(e) =>
                setForm({ ...form, consent_given: e.target.checked })
              }
              className="mt-0.5"
            />
            Visitor consents to their data being stored for the purpose of
            this visit.
          </label>

          {error && (
            <p className="text-status-cancelled text-sm">{error}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-accent hover:bg-accent/90 transition-colors text-white font-medium rounded-lg py-2.5 text-sm disabled:opacity-60"
          >
            {submitting ? "Registering..." : "Register Visitor"}
          </button>
        </form>
      </div>
    </div>
  );
}