import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import axios from "axios";

interface OrgInfo {
  id: string;
  name: string;
  slug: string;
}

interface EmployeeOption {
  id: string;
  full_name: string;
  department: string | null;
}

interface QRResult {
  qr_token: string;
  qr_image_base64: string;
}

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

const API_BASE = import.meta.env.VITE_API_BASE_URL;

export default function PublicRegister() {
  const { orgSlug } = useParams();
  const [org, setOrg] = useState<OrgInfo | null>(null);
  const [employees, setEmployees] = useState<EmployeeOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [qrResult, setQrResult] = useState<QRResult | null>(null);

  const [form, setForm] = useState({
    host_employee_id: "",
    visitor_type: "guest",
    full_name: "",
    company_name: "",
    mobile: "",
    email: "",
    purpose: "",
    consent_given: false,
  });

  useEffect(() => {
    Promise.all([
      axios.get(`${API_BASE}/public/org/${orgSlug}`),
      axios.get(`${API_BASE}/public/org/${orgSlug}/employees`),
    ])
      .then(([orgRes, empRes]) => {
        setOrg(orgRes.data);
        setEmployees(empRes.data);
      })
      .finally(() => setLoading(false));
  }, [orgSlug]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.consent_given) {
      setError("Please provide consent to proceed.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await axios.post(
        `${API_BASE}/public/org/${orgSlug}/register`,
        form
      );
      const visitorId = res.data.id;
      const qrRes = await axios.get(
  `${API_BASE}/public/visitor/${visitorId}/qr`
).catch(() => null);

      if (qrRes) {
        setQrResult(qrRes.data);
      } else {
        setQrResult({ qr_token: res.data.qr_token, qr_image_base64: "" });
      }
    } catch {
      setError("Could not submit registration. Please check your details.");
    } finally {
      setSubmitting(false);
    }
  }
  function downloadQR() {
    if (!qrResult?.qr_image_base64) return;
    const link = document.createElement("a");
    link.href = `data:image/png;base64,${qrResult.qr_image_base64}`;
    link.download = `visitor-qr-${qrResult.qr_token}.png`;
    link.click();
  }


  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ink">
        <p className="text-muted">Loading...</p>
      </div>
    );
  }

  if (!org) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ink">
        <p className="text-status-cancelled">Organization not found.</p>
      </div>
    );
  }

  if (qrResult) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ink px-4">
        <div className="bg-panel border border-line rounded-2xl p-8 text-center max-w-sm w-full">
          <h1 className="font-display font-semibold text-xl mb-2">
            You're registered!
          </h1>
          <p className="text-muted text-sm mb-6">
            Show this QR code at the reception desk to check in.
          </p>
          {qrResult.qr_image_base64 && (
            <img
              src={`data:image/png;base64,${qrResult.qr_image_base64}`}
              alt="Your check-in QR code"
              className="mx-auto rounded-lg"
            />
          )}
          <p className="text-muted text-xs mt-4 font-mono">
            {qrResult.qr_token}
          </p>
          <button
            onClick={downloadQR}
            className="mt-4 w-full bg-accent hover:bg-accent/90 transition-colors text-white font-medium rounded-lg py-2.5 text-sm"
>
            Download QR Code
            </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-ink px-4 py-10">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-2 mb-6 justify-center">
          <ShieldCheck className="text-accent" size={26} />
        <span className="font-display font-semibold text-lg">
            Visitor Registration
            </span>
        </div>

        <div className="bg-panel border border-line rounded-2xl p-6">
          <h1 className="font-display font-semibold text-xl mb-1">
            SwaranSoft Support Solutions
            </h1>
          <p className="text-muted text-sm mb-6">
            Please fill in your details before your visit
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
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
                  onChange={(e) =>
                    setForm({ ...form, mobile: e.target.value })
                  }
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
                    <option key={t} value={t}>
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
                value={form.company_name}
                onChange={(e) =>
                  setForm({ ...form, company_name: e.target.value })
                }
                className="w-full bg-panel-raised border border-line rounded-lg px-3 py-2.5 text-sm outline-none focus:border-accent"
              />
            </div>

            <div>
              <label className="text-sm text-muted mb-1.5 block">
                Who are you visiting?
              </label>
              <select
                required
                value={form.host_employee_id}
                onChange={(e) =>
                  setForm({ ...form, host_employee_id: e.target.value })
                }
                className="w-full bg-panel-raised border border-line rounded-lg px-3 py-2.5 text-sm outline-none focus:border-accent"
              >
                <option value="">Select person</option>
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
                value={form.purpose}
                onChange={(e) =>
                  setForm({ ...form, purpose: e.target.value })
                }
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
              I consent to my data being stored for the purpose of this visit.
            </label>

            {error && (
              <p className="text-status-cancelled text-sm">{error}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-accent hover:bg-accent/90 transition-colors text-white font-medium rounded-lg py-2.5 text-sm disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Register"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}