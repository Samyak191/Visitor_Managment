import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import apiClient from "../api/client";
import Layout from "../components/Layout";
import type { Employee } from "../types";

export default function Employees() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  function loadEmployees() {
    setLoading(true);
    apiClient
      .get<Employee[]>("/employees/")
      .then((res) => setEmployees(res.data))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadEmployees();
  }, []);

  return (
    <Layout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display font-semibold text-2xl mb-1">
              Employees
            </h1>
            <p className="text-muted text-sm">Company directory</p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-accent hover:bg-accent/90 transition-colors text-white font-medium rounded-lg px-4 py-2.5 text-sm"
          >
            <Plus size={18} />
            Add Employee
          </button>
        </div>

        <div className="bg-panel border border-line rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-muted text-xs uppercase tracking-wide">
                <th className="text-left px-6 py-3 font-medium">Name</th>
                <th className="text-left px-6 py-3 font-medium">Email</th>
                <th className="text-left px-6 py-3 font-medium">
                  Department
                </th>
                <th className="text-left px-6 py-3 font-medium">
                  Designation
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-muted">
                    Loading...
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-muted">
                    No employees added yet.
                  </td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr
                    key={emp.id}
                    className="border-b border-line last:border-0 hover:bg-panel-raised transition-colors"
                  >
                    <td className="px-6 py-4 font-medium">{emp.full_name}</td>
                    <td className="px-6 py-4 text-muted">{emp.email}</td>
                    <td className="px-6 py-4 text-muted">
                      {emp.department ?? "—"}
                    </td>
                    <td className="px-6 py-4 text-muted">
                      {emp.designation ?? "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <AddEmployeeModal
          onClose={() => setShowForm(false)}
          onSuccess={() => {
            setShowForm(false);
            loadEmployees();
          }}
        />
      )}
    </Layout>
  );
}

function AddEmployeeModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    department: "",
    designation: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await apiClient.post("/employees/", form);
      onSuccess();
    } catch {
      setError("Could not add employee. Check the details and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-panel border border-line rounded-2xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-4 border-b border-line">
          <h2 className="font-display font-semibold">Add Employee</h2>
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

          <div>
            <label className="text-sm text-muted mb-1.5 block">
              Work Email
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full bg-panel-raised border border-line rounded-lg px-3 py-2.5 text-sm outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="text-sm text-muted mb-1.5 block">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full bg-panel-raised border border-line rounded-lg px-3 py-2.5 text-sm outline-none focus:border-accent"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-muted mb-1.5 block">
                Department
              </label>
              <input
                value={form.department}
                onChange={(e) =>
                  setForm({ ...form, department: e.target.value })
                }
                className="w-full bg-panel-raised border border-line rounded-lg px-3 py-2.5 text-sm outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="text-sm text-muted mb-1.5 block">
                Designation
              </label>
              <input
                value={form.designation}
                onChange={(e) =>
                  setForm({ ...form, designation: e.target.value })
                }
                className="w-full bg-panel-raised border border-line rounded-lg px-3 py-2.5 text-sm outline-none focus:border-accent"
              />
            </div>
          </div>

          {error && (
            <p className="text-status-cancelled text-sm">{error}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-accent hover:bg-accent/90 transition-colors text-white font-medium rounded-lg py-2.5 text-sm disabled:opacity-60"
          >
            {submitting ? "Adding..." : "Add Employee"}
          </button>
        </form>
      </div>
    </div>
  );
}