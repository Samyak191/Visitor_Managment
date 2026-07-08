import { useEffect, useState } from "react";
import { Users, UserCheck, Clock, Building2 } from "lucide-react";
import apiClient from "../api/client";
import Layout from "../components/Layout";
import type { Visitor } from "../types";

export default function Dashboard() {
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get<Visitor[]>("/visitors/")
      .then((res) => setVisitors(res.data))
      .finally(() => setLoading(false));
  }, []);

  const pending = visitors.filter((v) => v.status === "pending").length;
  const checkedIn = visitors.filter((v) => v.status === "checked_in").length;
  const total = visitors.length;

  const stats = [
    { label: "Total Visitors Today", value: total, icon: Users },
    { label: "Currently Checked In", value: checkedIn, icon: UserCheck },
    { label: "Pending Arrival", value: pending, icon: Clock },
    { label: "Active Offices", value: 1, icon: Building2 },
  ];

  return (
    <Layout>
      <div className="p-8">
        <h1 className="font-display font-semibold text-2xl mb-1">
          Dashboard
        </h1>
        <p className="text-muted text-sm mb-8">
          Overview of today's visitor activity
        </p>

        <div className="grid grid-cols-4 gap-4 mb-8">
          {stats.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="bg-panel border border-line rounded-2xl p-5"
            >
              <Icon className="text-accent mb-3" size={20} />
              <p className="text-2xl font-display font-semibold">
                {loading ? "—" : value}
              </p>
              <p className="text-muted text-sm mt-1">{label}</p>
            </div>
          ))}
        </div>

        <div className="bg-panel border border-line rounded-2xl p-6">
          <h2 className="font-display font-semibold mb-4">Recent Visitors</h2>
          {loading ? (
            <p className="text-muted text-sm">Loading...</p>
          ) : visitors.length === 0 ? (
            <p className="text-muted text-sm">No visitors registered yet.</p>
          ) : (
            <div className="space-y-2">
              {visitors.slice(0, 5).map((v) => (
                <div
                  key={v.id}
                  className="flex items-center justify-between py-2 border-b border-line last:border-0"
                >
                  <div>
                    <p className="text-sm font-medium">{v.full_name}</p>
                    <p className="text-muted text-xs">{v.purpose}</p>
                  </div>
                  <StatusPill status={v.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

export function StatusPill({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending: "bg-status-pending/15 text-status-pending",
    checked_in: "bg-status-checkedin/15 text-status-checkedin",
    checked_out: "bg-status-checkedout/15 text-status-checkedout",
    cancelled: "bg-status-cancelled/15 text-status-cancelled",
  };
  const labels: Record<string, string> = {
    pending: "Pending",
    checked_in: "Checked In",
    checked_out: "Checked Out",
    cancelled: "Cancelled",
  };
  return (
    <span
      className={`text-xs font-medium px-2.5 py-1 rounded-full ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}